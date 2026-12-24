import { NextResponse } from "next/server";
import { checkAppAuth } from "@/lib/auth/session";
import { NO_STORE_HEADERS } from "@/lib/db/api-errors";
import { createCanvas, listCanvases } from "@/lib/db/canvas";
import { handleCanvasRouteError } from "@/lib/db/canvas-route-errors";
import { createCanvasSchema } from "@/lib/validations/canvas";

/** Lists all canvas summaries ordered by most recently updated. */
export async function GET(request: Request) {
  const unauthorized = checkAppAuth(request);
  if (unauthorized) return unauthorized;

  try {
    const canvases = await listCanvases();
    return NextResponse.json({ canvases }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return handleCanvasRouteError(error);
  }
}

/** Creates a new Excalidraw canvas row. */
export async function POST(request: Request) {
  const unauthorized = checkAppAuth(request);
  if (unauthorized) return unauthorized;

  try {
    const raw = await request.json();
    const parsed = createCanvasSchema.parse(raw);
    const canvas = await createCanvas(parsed);
    return NextResponse.json(
      { canvas },
      { status: 201, headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    return handleCanvasRouteError(error);
  }
}
