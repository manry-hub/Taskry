import { NextResponse } from "next/server";
import { checkAppAuth } from "@/lib/auth/session";
import { NO_STORE_HEADERS } from "@/lib/db/api-errors";
import {
  deleteCanvasById,
  getCanvasById,
  upsertCanvas,
} from "@/lib/db/canvas";
import { handleCanvasRouteError } from "@/lib/db/canvas-route-errors";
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
    return handleCanvasRouteError(error);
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
    return handleCanvasRouteError(error);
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
    return handleCanvasRouteError(error);
  }
}
