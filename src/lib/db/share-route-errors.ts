import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  NO_STORE_HEADERS,
  handleDatabaseRouteError,
} from "@/lib/db/api-errors";
import { CanvasNotFoundError, CanvasTooLargeError } from "@/lib/db/canvas";
import { ShareNotFoundError } from "@/lib/db/shares";

/** Shared error mapper for `/api/shares*` and `/api/share/[token]` route handlers. */
export function handleShareRouteError(error: unknown): NextResponse {
  if (error instanceof SyntaxError) {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: "Invalid share payload.",
        issues: error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  if (error instanceof CanvasTooLargeError) {
    return NextResponse.json(
      { error: error.message },
      { status: 413, headers: NO_STORE_HEADERS },
    );
  }

  if (error instanceof ShareNotFoundError) {
    return NextResponse.json(
      { error: "Share link not found." },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  if (error instanceof CanvasNotFoundError) {
    return NextResponse.json(
      { error: "Target canvas not found." },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  return handleDatabaseRouteError(error);
}
