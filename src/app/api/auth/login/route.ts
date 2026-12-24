import { NextResponse } from "next/server";
import { z } from "zod";
import {
  buildSessionCookieOptions,
  createSessionToken,
  isAppAuthEnabled,
  isSameOriginRequest,
  verifyAppPassword,
} from "@/lib/auth/session";
import { NO_STORE_HEADERS } from "@/lib/db/api-errors";

const loginSchema = z.object({
  password: z.string().min(1).max(500),
});

const MAX_ATTEMPTS = 8;
const WINDOW_MS = 60 * 1000;
const MAX_TRACKED_KEYS = 5_000;
const attemptMap = new Map<string, { count: number; resetAt: number }>();

function pruneExpiredAttempts(now: number): void {
  for (const [key, entry] of attemptMap) {
    if (entry.resetAt <= now) {
      attemptMap.delete(key);
    }
  }
  while (attemptMap.size >= MAX_TRACKED_KEYS) {
    const oldestKey = attemptMap.keys().next().value;
    if (oldestKey === undefined) break;
    attemptMap.delete(oldestKey);
  }
}

function getClientKey(request: Request): string {
  const platformIp = request.headers.get("x-vercel-forwarded-for");
  if (platformIp) return platformIp.split(",")[0].trim();
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const hops = forwarded
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    if (hops.length > 0) return hops[hops.length - 1];
  }
  return "local";
}

function isRateLimited(clientKey: string): boolean {
  const now = Date.now();
  const entry = attemptMap.get(clientKey);
  if (!entry || entry.resetAt <= now) {
    if (entry) attemptMap.delete(clientKey);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(clientKey: string): void {
  const now = Date.now();
  const entry = attemptMap.get(clientKey);
  if (!entry || entry.resetAt <= now) {
    pruneExpiredAttempts(now);
    attemptMap.set(clientKey, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }
  entry.count += 1;
}

/** Authenticates the single-user password and issues an HttpOnly signed session cookie. */
export async function POST(request: Request): Promise<NextResponse> {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Forbidden: cross-origin request rejected." },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  if (!isAppAuthEnabled()) {
    return NextResponse.json(
      { ok: true, authEnabled: false },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  }

  const clientKey = getClientKey(request);
  if (isRateLimited(clientKey)) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a minute and try again." },
      { status: 429, headers: NO_STORE_HEADERS },
    );
  }

  let password: string;
  try {
    const raw: unknown = await request.json();
    ({ password } = loginSchema.parse(raw));
  } catch {
    return NextResponse.json(
      { error: "Invalid login request." },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  if (!verifyAppPassword(password)) {
    recordFailure(clientKey);
    return NextResponse.json(
      { error: "Invalid password." },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  attemptMap.delete(clientKey);
  try {
    const token = createSessionToken();
    const response = NextResponse.json(
      { ok: true, authEnabled: true },
      { status: 200, headers: NO_STORE_HEADERS },
    );
    response.cookies.set({
      ...buildSessionCookieOptions(),
      value: token,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Authentication service is misconfigured." },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }
}
