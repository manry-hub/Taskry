import { NextResponse } from "next/server";
import { checkV1ApiAuth } from "@/lib/db/api-auth";
import { handleV1RouteError, NO_STORE_HEADERS } from "@/lib/db/api-errors";
import { mutateTaskryDocument } from "@/lib/db/mutate";
import { readTaskryDocument } from "@/lib/db/postgres";
import { quickUpdateNoteSchema } from "@/lib/validations/taskry";
import type { Note } from "@/types/taskry";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/** Fetches a single note by ID. */
export async function GET(
  request: Request,
  context: RouteContext,
): Promise<NextResponse> {
  const authError = checkV1ApiAuth(request);
  if (authError) return authError;

  try {
    const { id } = await context.params;
    const { document, sha } = await readTaskryDocument();
    const note = (document.notes ?? []).find((n) => n.id === id);

    if (!note) {
      return NextResponse.json(
        { error: "Note not found." },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }

    return NextResponse.json(
      { note, sha },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch (error: unknown) {
    return handleV1RouteError(error);
  }
}

/** Partially updates a single note by ID with optimistic concurrency retry. */
export async function PATCH(
  request: Request,
  context: RouteContext,
): Promise<NextResponse> {
  const authError = checkV1ApiAuth(request);
  if (authError) return authError;

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const input = quickUpdateNoteSchema.parse(body);

    const { result: updatedNote, sha } = await mutateTaskryDocument<Note | null>(
      (doc, nowIso) => {
        const notes = doc.notes ?? [];
        const exists = notes.some((n) => n.id === id);
        if (!exists) {
          return { document: doc, result: null, changed: false };
        }

        const nextNotes = notes.map((note) =>
          note.id === id ? { ...note, ...input, updatedAt: nowIso } : note,
        );
        const updated = nextNotes.find((n) => n.id === id) ?? null;
        return { document: { ...doc, notes: nextNotes }, result: updated };
      },
    );

    if (!updatedNote) {
      return NextResponse.json(
        { error: "Note not found." },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }

    return NextResponse.json(
      { note: updatedNote, sha },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch (error: unknown) {
    return handleV1RouteError(error);
  }
}

/** Deletes a single note by ID with optimistic concurrency retry. */
export async function DELETE(
  request: Request,
  context: RouteContext,
): Promise<NextResponse> {
  const authError = checkV1ApiAuth(request);
  if (authError) return authError;

  try {
    const { id } = await context.params;

    const { result: deleted, sha } = await mutateTaskryDocument<boolean>(
      (doc) => {
        const notes = doc.notes ?? [];
        const nextNotes = notes.filter((n) => n.id !== id);
        if (nextNotes.length === notes.length) {
          return { document: doc, result: false, changed: false };
        }
        return {
          document: { ...doc, notes: nextNotes },
          result: true,
        };
      },
    );

    if (!deleted) {
      return NextResponse.json(
        { error: "Note not found." },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }

    return NextResponse.json(
      { deleted: true, id, sha },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch (error: unknown) {
    return handleV1RouteError(error);
  }
}
