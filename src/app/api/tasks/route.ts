import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { checkAppAuth } from "@/lib/auth/session";
import {
  handleDatabaseRouteError,
  NO_STORE_HEADERS,
} from "@/lib/db/api-errors";
import { readTaskryDocument, writeTaskryDocument } from "@/lib/db/postgres";
import { putTasksRequestSchema } from "@/lib/validations/taskry";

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

  return handleDatabaseRouteError(error);
}

/** Reads the latest Taskry JSON document and optimistic concurrency version. */
export async function GET(request?: Request): Promise<NextResponse> {
  if (request) {
    const unauthorized = checkAppAuth(request);
    if (unauthorized) return unauthorized;
  } else {
    const unauthorized = checkAppAuth(new Request("http://localhost/api/tasks"));
    if (unauthorized) return unauthorized;
  }

  try {
    const payload = await readTaskryDocument();
    return NextResponse.json(payload, { status: 200, headers: NO_STORE_HEADERS });
  } catch (error: unknown) {
    return handleRouteError(error);
  }
}

/** Validates and commits an updated Taskry JSON document using version OCC. */
export async function PUT(request: Request): Promise<NextResponse> {
  const unauthorized = checkAppAuth(request);
  if (unauthorized) return unauthorized;

  try {
    const body: unknown = await request.json();
    const { document, sha } = putTasksRequestSchema.parse(body);
    const updated = await writeTaskryDocument(document, sha);
    return NextResponse.json(updated, { status: 200, headers: NO_STORE_HEADERS });
  } catch (error: unknown) {
    return handleRouteError(error);
  }
}
