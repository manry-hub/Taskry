import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { NO_STORE_HEADERS } from "@/lib/db/api-errors";

export const SESSION_COOKIE_NAME = "taskry_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

function getConfiguredPassword(): string | null {
  const value = process.env.TASKRY_APP_PASSWORD?.trim();
  return value && value.length > 0 ? value : null;
}

/** Returns true when single-user password authentication is enabled via env. */
export function isAppAuthEnabled(): boolean {
  return getConfiguredPassword() !== null;
}

function getSigningKey(
  explicitSecret?: string | undefined,
  passwordFallback?: string | undefined,
): Buffer {
  const rawSecret = (
    explicitSecret ??
    process.env.TASKRY_SESSION_SECRET ??
    ""
  ).trim();
  if (rawSecret.length > 0) {
    return createHash("sha256").update(rawSecret).digest();
  }
  const fallback = (
    passwordFallback ??
    process.env.TASKRY_APP_PASSWORD ??
    ""
  ).trim();
  return createHash("sha256").update(`taskry-session:${fallback}`).digest();
}

function constantTimeStringEqual(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

/** Verifies the provided password against the configured password using constant-time hashing. */
export function verifyAppPassword(
  provided: string,
  expectedPassword: string | null = getConfiguredPassword(),
): boolean {
  if (!expectedPassword) return false;
  if (typeof provided !== "string" || provided.length === 0) return false;
  return constantTimeStringEqual(provided, expectedPassword);
}

/** Creates an HMAC-SHA256 signed session token valid for `ttlSeconds`. */
export function createSessionToken(options?: {
  nowMs?: number;
  ttlSeconds?: number;
  secret?: string;
  passwordFallback?: string;
}): string {
  const nowMs = options?.nowMs ?? Date.now();
  const ttlSeconds = options?.ttlSeconds ?? SESSION_TTL_SECONDS;
  const exp = Math.floor(nowMs / 1000) + ttlSeconds;
  const payload = Buffer.from(JSON.stringify({ exp }), "utf8").toString(
    "base64url",
  );
  const key = getSigningKey(options?.secret, options?.passwordFallback);
  const sig = createHmac("sha256", key).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

/** Verifies signature and expiration of a signed session token. */
export function verifySessionToken(
  token: string | undefined | null,
  options?: {
    nowMs?: number;
    secret?: string;
    passwordFallback?: string;
  },
): boolean {
  if (!token || typeof token !== "string") return false;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0 || dotIdx === token.length - 1) return false;

  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (sig.includes(".")) return false;

  const key = getSigningKey(options?.secret, options?.passwordFallback);
  const expectedSig = createHmac("sha256", key)
    .update(payload)
    .digest("base64url");

  const bufA = Buffer.from(sig, "utf8");
  const bufB = Buffer.from(expectedSig, "utf8");
  if (bufA.length !== bufB.length || !timingSafeEqual(bufA, bufB)) {
    return false;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as { exp?: unknown };
    if (typeof parsed.exp !== "number" || !Number.isFinite(parsed.exp)) {
      return false;
    }
    const nowSec = Math.floor((options?.nowMs ?? Date.now()) / 1000);
    return parsed.exp > nowSec;
  } catch {
    return false;
  }
}

/** Reads a specific cookie value from a raw Cookie header string. */
export function readCookieFromHeader(
  cookieHeader: string | null,
  name: string,
): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const eqIdx = part.indexOf("=");
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(eqIdx + 1).trim());
    }
  }
  return null;
}

/** Returns true if the incoming Request carries a valid session (or auth is disabled). */
export function isRequestAuthenticated(request: Request): boolean {
  if (!isAppAuthEnabled()) return true;
  const token = readCookieFromHeader(
    request.headers.get("cookie"),
    SESSION_COOKIE_NAME,
  );
  return verifySessionToken(token);
}

/**
 * Guards app API routes (`/api/tasks`, `/api/canvases*`).
 * Returns a 401 NextResponse when auth is enabled and the session cookie is missing/invalid.
 */
export function checkAppAuth(request: Request): NextResponse | null {
  if (isRequestAuthenticated(request)) {
    return null;
  }
  return NextResponse.json(
    { error: "Unauthorized. Please sign in." },
    { status: 401, headers: NO_STORE_HEADERS },
  );
}

/** Builds standard cookie options for the Taskry session cookie. */
export function buildSessionCookieOptions(maxAge = SESSION_TTL_SECONDS) {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
