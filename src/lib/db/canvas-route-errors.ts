import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  NO_STORE_HEADERS,
  handleDatabaseRouteError,
} from "@/lib/db/api-errors";
import {
  CanvasConflictError,
  CanvasNotFoundError,
  CanvasTooLargeError,
} from "@/lib/db/canvas";

/** Shared error mapper for `/api/canvases` and `/api/canvases/[id]` route handlers. */
export function handleCanvasRouteError(error: unknown): NextResponse {
  if (error instanceof SyntaxError) {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: "Invalid canvas payload.",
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

  if (error instanceof CanvasNotFoundError) {
    return NextResponse.json(
      { error: "Canvas not found." },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  if (error instanceof CanvasConflictError) {
    return NextResponse.json(
      { error: "Canvas with this ID already exists." },
      { status: 409, headers: NO_STORE_HEADERS },
    );
  }

  return handleDatabaseRouteError(error);
}
