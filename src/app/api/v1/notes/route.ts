import { NextResponse } from "next/server";
import { checkV1ApiAuth } from "@/lib/db/api-auth";
import { handleV1RouteError, NO_STORE_HEADERS } from "@/lib/db/api-errors";
import { mutateTaskryDocument } from "@/lib/db/mutate";
import { readTaskryDocument } from "@/lib/db/postgres";
import { applyCreateNote, createEntityId } from "@/lib/utils/document-mutations";
import { quickCreateNoteSchema } from "@/lib/validations/taskry";
import type { Note } from "@/types/taskry";

const DEFAULT_LIMIT = 100;
const MAX_LIMIT = 500;

/** Lists notes with optional pinned and limit query filters. */
export async function GET(request: Request): Promise<NextResponse> {
  const authError = checkV1ApiAuth(request);
  if (authError) return authError;

  try {
    const { searchParams } = new URL(request.url);
    const pinnedParam = searchParams.get("pinned");
    const limitParam = searchParams.get("limit");

    const parsedLimit = limitParam ? Number.parseInt(limitParam, 10) : DEFAULT_LIMIT;
    const limit =
      Number.isInteger(parsedLimit) && parsedLimit > 0
        ? Math.min(parsedLimit, MAX_LIMIT)
        : DEFAULT_LIMIT;

    const { document, sha } = await readTaskryDocument();
    let notes = document.notes ?? [];

    if (pinnedParam === "true" || pinnedParam === "false") {
      const wantPinned = pinnedParam === "true";
      notes = notes.filter((n) => n.pinned === wantPinned);
    }

    const total = notes.length;
    const sliced = notes.slice(0, limit);

    return NextResponse.json(
      { notes: sliced, count: sliced.length, total, sha },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch (error: unknown) {
    return handleV1RouteError(error);
  }
}

/** Creates a single note using optimistic concurrency retry. */
export async function POST(request: Request): Promise<NextResponse> {
  const authError = checkV1ApiAuth(request);
  if (authError) return authError;

  try {
    const body: unknown = await request.json();
    const input = quickCreateNoteSchema.parse(body);

    const { result: createdNote, sha } = await mutateTaskryDocument<Note>(
      (doc, nowIso) => {
        const id = createEntityId();
        const withCreated = applyCreateNote(
          doc,
          id,
          { title: input.title, content: input.content },
          nowIso,
        );
        const baseNote = withCreated.notes[0];
        const enriched: Note = {
          ...baseNote,
          pinned: input.pinned ?? baseNote.pinned,
          color: input.color !== undefined ? input.color : baseNote.color,
        };
        const notes = [enriched, ...withCreated.notes.slice(1)];
        return {
          document: { ...withCreated, notes },
          result: enriched,
        };
      },
    );

    return NextResponse.json(
      { note: createdNote, sha },
      { status: 201, headers: NO_STORE_HEADERS },
    );
  } catch (error: unknown) {
    return handleV1RouteError(error);
  }
}
