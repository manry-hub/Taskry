import { NextResponse } from "next/server";
import { z } from "zod";
import {
  buildSessionCookieOptions,
  createSessionToken,
  isAppAuthEnabled,
  verifyAppPassword,
} from "@/lib/auth/session";
import { NO_STORE_HEADERS } from "@/lib/db/api-errors";

const loginSchema = z.object({
  password: z.string().min(1).max(500),
});

const MAX_ATTEMPTS = 8;
const WINDOW_MS = 60 * 1000;
const attemptMap = new Map<string, { count: number; resetAt: number }>();

function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip")?.trim() || "local";
}

function isRateLimited(clientKey: string): boolean {
  const now = Date.now();
  const entry = attemptMap.get(clientKey);
  if (!entry || entry.resetAt <= now) return false;
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(clientKey: string): void {
  const now = Date.now();
  const entry = attemptMap.get(clientKey);
  if (!entry || entry.resetAt <= now) {
    attemptMap.set(clientKey, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }
  entry.count += 1;
}

/** Authenticates the single-user password and issues an HttpOnly signed session cookie. */
export async function POST(request: Request): Promise<NextResponse> {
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

  try {
    const raw: unknown = await request.json();
    const { password } = loginSchema.parse(raw);

    if (!verifyAppPassword(password)) {
      recordFailure(clientKey);
      return NextResponse.json(
        { error: "Invalid password." },
        { status: 401, headers: NO_STORE_HEADERS },
      );
    }

    attemptMap.delete(clientKey);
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
      { error: "Invalid login request." },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }
}
