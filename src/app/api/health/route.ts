import { NextResponse } from "next/server";
import { isOptionalBearerAuthorized } from "@/lib/db/api-auth";
import {
  handleDatabaseRouteError,
  NO_STORE_HEADERS,
} from "@/lib/db/api-errors";
import { checkDatabaseHealth } from "@/lib/db/postgres";

function isAuthorized(request: Request): boolean {
  const expectedSecret =
    process.env.KEEPALIVE_SECRET?.trim() || process.env.CRON_SECRET?.trim();
  return isOptionalBearerAuthorized(request, expectedSecret);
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
    return handleDatabaseRouteError(error);
  }
}
