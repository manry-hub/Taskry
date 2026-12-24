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

const MAX_TASKS_PAYLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

/** Validates and commits an updated Taskry JSON document using version OCC. */
export async function PUT(request: Request): Promise<NextResponse> {
  const unauthorized = checkAppAuth(request);
  if (unauthorized) return unauthorized;

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number.parseInt(contentLengthHeader, 10);
    if (
      Number.isFinite(declaredLength) &&
      declaredLength > MAX_TASKS_PAYLOAD_BYTES
    ) {
      return NextResponse.json(
        { error: "Task document payload exceeds the 5 MB limit." },
        { status: 413, headers: NO_STORE_HEADERS },
      );
    }
  }

  try {
    const rawText = await request.text();
    if (Buffer.byteLength(rawText, "utf8") > MAX_TASKS_PAYLOAD_BYTES) {
      return NextResponse.json(
        { error: "Task document payload exceeds the 5 MB limit." },
        { status: 413, headers: NO_STORE_HEADERS },
      );
    }
    const body: unknown = JSON.parse(rawText);
    const { document, sha } = putTasksRequestSchema.parse(body);
    const updated = await writeTaskryDocument(document, sha);
    return NextResponse.json(updated, { status: 200, headers: NO_STORE_HEADERS });
  } catch (error: unknown) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }
    return handleRouteError(error);
  }
}
