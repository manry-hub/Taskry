import { Liveblocks } from "@liveblocks/node";
import { NextResponse } from "next/server";
import {
  isRequestAuthenticated,
  isSameOriginRequest,
} from "@/lib/auth/session";
import {
  buildCanvasRoomId,
  isValidCanvasRoomId,
} from "@/lib/canvas/liveblocks-sync";
import { NO_STORE_HEADERS } from "@/lib/db/api-errors";
import { getShareByToken } from "@/lib/db/shares";
import { shareTokenSchema } from "@/lib/validations/share";

/**
 * Issues short-lived Liveblocks room access tokens for Taskry Excalidraw canvases.
 * - Authenticated owner sessions receive `FULL_ACCESS` to any valid canvas room.
 * - Public visitors presenting a valid `shareToken` for that exact canvas receive
 *   `READ_ACCESS` (view-only) or `FULL_ACCESS` (editable).
 */
export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Forbidden: cross-origin request rejected." },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  let body: { room?: unknown; shareToken?: unknown };
  try {
    body = (await request.json()) as { room?: unknown; shareToken?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const isOwner = isRequestAuthenticated(request);
  let guestAccess: "view" | "edit" | null = null;

  if (!isOwner) {
    const tokenParsed = shareTokenSchema.safeParse(body?.shareToken);
    if (!tokenParsed.success) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in." },
        { status: 401, headers: NO_STORE_HEADERS },
      );
    }

    if (!isValidCanvasRoomId(body?.room)) {
      return NextResponse.json(
        { error: "Invalid canvas room identifier." },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    let share = null;
    try {
      share = await getShareByToken(tokenParsed.data);
    } catch {
      return NextResponse.json(
        { error: "Failed to verify share link." },
        { status: 500, headers: NO_STORE_HEADERS },
      );
    }

    if (
      !share ||
      share.resourceType !== "canvas" ||
      buildCanvasRoomId(share.resourceId) !== body.room
    ) {
      return NextResponse.json(
        { error: "Forbidden: invalid or revoked share link." },
        { status: 403, headers: NO_STORE_HEADERS },
      );
    }

    guestAccess = share.access;
  }

  const secret = process.env.LIVEBLOCKS_SECRET_KEY?.trim();
  if (!secret) {
    return NextResponse.json(
      { error: "Liveblocks real-time sync is not configured." },
      { status: 503, headers: NO_STORE_HEADERS },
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
    const session = liveblocks.prepareSession(
      isOwner ? "taskry-owner" : `taskry-guest-${guestAccess}`,
      {
        userInfo: { name: isOwner ? "Taskry" : "Guest" },
      },
    );

    if (isOwner || guestAccess === "edit") {
      session.allow(body.room, session.FULL_ACCESS);
    } else {
      session.allow(body.room, session.READ_ACCESS);
    }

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
