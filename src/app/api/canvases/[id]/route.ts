import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { checkAppAuth } from "@/lib/auth/session";
import {
  NO_STORE_HEADERS,
  handleDatabaseRouteError,
} from "@/lib/db/api-errors";
import {
  CanvasNotFoundError,
  CanvasTooLargeError,
  deleteCanvasById,
  getCanvasById,
  upsertCanvas,
} from "@/lib/db/canvas";
import { updateCanvasSchema } from "@/lib/validations/canvas";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/** Fetches a single canvas including its Excalidraw scene payload. */
export async function GET(request: Request, context: RouteContext) {
  const unauthorized = checkAppAuth(request);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await context.params;
    const canvas = await getCanvasById(id);
    return NextResponse.json({ canvas }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    if (error instanceof CanvasNotFoundError) {
      return NextResponse.json(
        { error: "Canvas not found." },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }
    return handleDatabaseRouteError(error);
  }
}

/** Updates a canvas title and/or Excalidraw scene with size-limit protection. */
export async function PUT(request: Request, context: RouteContext) {
  const unauthorized = checkAppAuth(request);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await context.params;
    const raw = await request.json();
    const parsed = updateCanvasSchema.parse(raw);
    const canvas = await upsertCanvas(id, parsed);
    return NextResponse.json({ canvas }, { headers: NO_STORE_HEADERS });
  } catch (error) {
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
    return handleDatabaseRouteError(error);
  }
}

/** Deletes a canvas by ID. */
export async function DELETE(request: Request, context: RouteContext) {
  const unauthorized = checkAppAuth(request);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await context.params;
    await deleteCanvasById(id);
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    if (error instanceof CanvasNotFoundError) {
      return NextResponse.json(
        { error: "Canvas not found." },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }
    return handleDatabaseRouteError(error);
  }
}
