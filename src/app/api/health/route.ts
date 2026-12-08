import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import {
  checkDatabaseHealth,
  DatabaseConfigError,
  DatabaseStorageError,
} from "@/lib/db/postgres";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

function isAuthorized(request: Request): boolean {
  const expectedSecret =
    process.env.KEEPALIVE_SECRET?.trim() || process.env.CRON_SECRET?.trim();

  if (!expectedSecret) {
    return true;
  }

  const authHeader = request.headers.get("authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) {
    return false;
  }

  const provided = Buffer.from(authHeader.slice("Bearer ".length).trim());
  const expected = Buffer.from(expectedSecret);

  if (provided.length !== expected.length) {
    return false;
  }

  return timingSafeEqual(provided, expected);
}

/** Lightweight read-only health check that exercises PostgreSQL without modifying task state. */
export async function GET(request: Request): Promise<NextResponse> {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  try {
    const status = await checkDatabaseHealth();
    return NextResponse.json(status, { status: 200, headers: NO_STORE_HEADERS });
  } catch (error: unknown) {
    const errName = error instanceof Error ? error.name : "";

    if (
      error instanceof DatabaseConfigError ||
      errName === "DatabaseConfigError"
    ) {
      return NextResponse.json(
        { error: "Database service is not configured." },
        { status: 503, headers: NO_STORE_HEADERS },
      );
    }

    if (
      error instanceof DatabaseStorageError ||
      errName === "DatabaseStorageError"
    ) {
      return NextResponse.json(
        { error: "Database storage error." },
        { status: 502, headers: NO_STORE_HEADERS },
      );
    }

    return NextResponse.json(
      { error: "Unexpected server error." },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
