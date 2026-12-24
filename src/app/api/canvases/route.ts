import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { checkAppAuth } from "@/lib/auth/session";
import {
  NO_STORE_HEADERS,
  handleDatabaseRouteError,
} from "@/lib/db/api-errors";
import {
  CanvasTooLargeError,
  createCanvas,
  listCanvases,
} from "@/lib/db/canvas";
import { createCanvasSchema } from "@/lib/validations/canvas";

/** Lists all canvas summaries ordered by most recently updated. */
export async function GET(request: Request) {
  const unauthorized = checkAppAuth(request);
  if (unauthorized) return unauthorized;

  try {
    const canvases = await listCanvases();
    return NextResponse.json({ canvases }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return handleDatabaseRouteError(error);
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
    return handleDatabaseRouteError(error);
  }
}
