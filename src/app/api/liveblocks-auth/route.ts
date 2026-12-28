import { Liveblocks } from "@liveblocks/node";
import { NextResponse } from "next/server";
import { checkAppAuth } from "@/lib/auth/session";
import { isValidCanvasRoomId } from "@/lib/canvas/liveblocks-sync";
import { NO_STORE_HEADERS } from "@/lib/db/api-errors";

/**
 * Issues short-lived Liveblocks room access tokens for Taskry Excalidraw canvases.
 * Protected by the same single-user session cookie + CSRF checks as `/api/canvases*`.
 */
export async function POST(request: Request) {
  const unauthorized = checkAppAuth(request);
  if (unauthorized) return unauthorized;

  const secret = process.env.LIVEBLOCKS_SECRET_KEY?.trim();
  if (!secret) {
    return NextResponse.json(
      { error: "Liveblocks real-time sync is not configured." },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  let body: { room?: unknown };
  try {
    body = (await request.json()) as { room?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  if (!isValidCanvasRoomId(body?.room)) {
    return NextResponse.json(
      { error: "Invalid canvas room identifier." },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  try {
    const liveblocks = new Liveblocks({ secret });
    const session = liveblocks.prepareSession("taskry-owner", {
      userInfo: { name: "Taskry" },
    });
    session.allow(body.room, session.FULL_ACCESS);

    const { status, body: responseBody } = await session.authorize();
    return new NextResponse(responseBody, {
      status,
      headers: {
        ...NO_STORE_HEADERS,
        "Content-Type": "application/json",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to authorize real-time canvas session." },
      { status: 502, headers: NO_STORE_HEADERS },
    );
  }
}
