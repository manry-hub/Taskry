import { NextResponse } from "next/server";
import { isSameOriginRequest } from "@/lib/auth/session";
import { NO_STORE_HEADERS } from "@/lib/db/api-errors";
import { getCanvasById, upsertCanvas } from "@/lib/db/canvas";
import { mutateTaskryDocument } from "@/lib/db/mutate";
import { readTaskryDocument } from "@/lib/db/postgres";
import { handleShareRouteError } from "@/lib/db/share-route-errors";
import { getShareByToken } from "@/lib/db/shares";
import {
  publicUpdateCanvasSchema,
  publicUpdateNoteSchema,
  shareTokenSchema,
} from "@/lib/validations/share";
import type { Note } from "@/types/taskry";

interface RouteContext {
  params: Promise<{ token: string }>;
}

/**
 * Fetches a single publicly shared canvas or note by its high-entropy token.
 * Strictly isolates the requested item — never returns sibling notes, tasks, or settings.
 */
export async function GET(_request: Request, context: RouteContext) {
  try {
    const { token: rawToken } = await context.params;
    const tokenParsed = shareTokenSchema.safeParse(rawToken);
    if (!tokenParsed.success) {
      return NextResponse.json(
        { error: "Share link not found." },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }

    const share = await getShareByToken(tokenParsed.data);
    if (!share) {
      return NextResponse.json(
        { error: "Share link not found or revoked." },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }

    if (share.resourceType === "canvas") {
      const canvas = await getCanvasById(share.resourceId);
      return NextResponse.json(
        {
          share: {
            resourceType: share.resourceType,
            access: share.access,
            updatedAt: share.updatedAt,
          },
          canvas,
        },
        { headers: NO_STORE_HEADERS },
      );
    }

    const { document } = await readTaskryDocument();
    const note = (document.notes ?? []).find((n) => n.id === share.resourceId);
    if (!note) {
      return NextResponse.json(
        { error: "Shared note no longer exists." },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }

    return NextResponse.json(
      {
        share: {
          resourceType: share.resourceType,
          access: share.access,
          updatedAt: share.updatedAt,
        },
        note: {
          id: note.id,
          title: note.title,
          content: note.content,
          updatedAt: note.updatedAt,
        },
      },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    return handleShareRouteError(error);
  }
}

/**
 * Updates a publicly shared canvas or note when the link grants `edit` access.
 * Notes are patched atomically via `mutateTaskryDocument` OCC retry so owner edits
 * to other tasks or notes are never overwritten.
 */
export async function PUT(request: Request, context: RouteContext) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Forbidden: cross-origin request rejected." },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  try {
    const { token: rawToken } = await context.params;
    const tokenParsed = shareTokenSchema.safeParse(rawToken);
    if (!tokenParsed.success) {
      return NextResponse.json(
        { error: "Share link not found." },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }

    const share = await getShareByToken(tokenParsed.data);
    if (!share) {
      return NextResponse.json(
        { error: "Share link not found or revoked." },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }

    if (share.access !== "edit") {
      return NextResponse.json(
        { error: "This shared link is view-only." },
        { status: 403, headers: NO_STORE_HEADERS },
      );
    }

    const rawBody: unknown = await request.json();

    if (share.resourceType === "canvas") {
      const patch = publicUpdateCanvasSchema.parse(rawBody);
      const canvas = await upsertCanvas(share.resourceId, patch);
      return NextResponse.json({ canvas }, { headers: NO_STORE_HEADERS });
    }

    const patch = publicUpdateNoteSchema.parse(rawBody);
    const { result: updatedNote } = await mutateTaskryDocument<Note | null>(
      (doc, nowIso) => {
        const notes = doc.notes ?? [];
        const exists = notes.some((n) => n.id === share.resourceId);
        if (!exists) {
          return { document: doc, result: null, changed: false };
        }

        const nextNotes = notes.map((note) =>
          note.id === share.resourceId
            ? {
                ...note,
                ...(patch.title !== undefined ? { title: patch.title } : {}),
                ...(patch.content !== undefined
                  ? { content: patch.content }
                  : {}),
                updatedAt: nowIso,
              }
            : note,
        );
        const updated =
          nextNotes.find((n) => n.id === share.resourceId) ?? null;
        return { document: { ...doc, notes: nextNotes }, result: updated };
      },
    );

    if (!updatedNote) {
      return NextResponse.json(
        { error: "Shared note no longer exists." },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }

    return NextResponse.json(
      {
        note: {
          id: updatedNote.id,
          title: updatedNote.title,
          content: updatedNote.content,
          updatedAt: updatedNote.updatedAt,
        },
      },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    return handleShareRouteError(error);
  }
}
