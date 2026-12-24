import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { isOpenAccessAllowed } from "@/lib/auth/session";
import { NO_STORE_HEADERS } from "@/lib/db/api-errors";

/**
 * Verifies an optional Bearer token against the provided expected secret.
 * Outside production (or when TASKRY_ALLOW_OPEN_ACCESS=true), unset secret allows open access.
 * In production, an unset secret fails closed unless explicitly opted into open access.
 */
export function isOptionalBearerAuthorized(
  request: Request,
  expectedSecret: string | undefined,
): boolean {
  const secret = expectedSecret?.trim();
  if (!secret) {
    return isOpenAccessAllowed();
  }

  const authHeader = request.headers.get("authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) {
    return false;
  }

  const provided = Buffer.from(authHeader.slice("Bearer ".length).trim());
  const expected = Buffer.from(secret);

  if (provided.length !== expected.length) {
    return false;
  }

  return timingSafeEqual(provided, expected);
}

/**
 * Guards /api/v1/* routes using optional TASKRY_API_KEY.
 * Returns a 401 NextResponse when unauthorized, or null when authorized.
 */
export function checkV1ApiAuth(request: Request): NextResponse | null {
  if (!isOptionalBearerAuthorized(request, process.env.TASKRY_API_KEY)) {
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }
  return null;
}
