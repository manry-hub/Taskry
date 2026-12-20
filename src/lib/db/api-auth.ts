import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { NO_STORE_HEADERS } from "@/lib/db/api-errors";

/**
 * Verifies an optional Bearer token against the provided expected secret.
 * When expectedSecret is empty/unset, access is allowed (open-app default).
 */
export function isOptionalBearerAuthorized(
  request: Request,
  expectedSecret: string | undefined,
): boolean {
  const secret = expectedSecret?.trim();
  if (!secret) {
    return true;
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
