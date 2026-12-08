import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  DatabaseConfigError,
  DatabaseConflictError,
  DatabaseStorageError,
  readTaskryDocument,
  writeTaskryDocument,
} from "@/lib/db/postgres";
import { putTasksRequestSchema } from "@/lib/validations/taskry";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

function handleRouteError(error: unknown): NextResponse {
  const errName = error instanceof Error ? error.name : "";

  if (error instanceof ZodError || errName === "ZodError") {
    const zodIssues =
      error instanceof ZodError
        ? error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          }))
        : [];
    return NextResponse.json(
      {
        error: "Invalid task document payload.",
        issues: zodIssues,
      },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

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

/** Reads the latest Taskry JSON document and optimistic concurrency version. */
export async function GET(): Promise<NextResponse> {
  try {
    const payload = await readTaskryDocument();
    return NextResponse.json(payload, { status: 200, headers: NO_STORE_HEADERS });
  } catch (error: unknown) {
    return handleRouteError(error);
  }
}

/** Validates and commits an updated Taskry JSON document using version OCC. */
export async function PUT(request: Request): Promise<NextResponse> {
  try {
    const body: unknown = await request.json();
    const { document, sha } = putTasksRequestSchema.parse(body);
    const updated = await writeTaskryDocument(document, sha);
    return NextResponse.json(updated, { status: 200, headers: NO_STORE_HEADERS });
  } catch (error: unknown) {
    return handleRouteError(error);
  }
}
