import { NextResponse } from "next/server";
import {
  DatabaseConfigError,
  DatabaseConflictError,
  DatabaseStorageError,
} from "@/lib/db/postgres";

export const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

/** Maps PostgreSQL storage errors to safe NextResponse objects without leaking secrets. */
export function handleDatabaseRouteError(error: unknown): NextResponse {
  const errName = error instanceof Error ? error.name : "";

  if (
    error instanceof DatabaseConflictError ||
    errName === "DatabaseConflictError"
  ) {
    return NextResponse.json(
      { error: "Conflict: remote data has changed. Refetch and reconcile." },
      { status: 409, headers: NO_STORE_HEADERS },
    );
  }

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
