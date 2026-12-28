import { NextResponse } from "next/server";
import { checkAppAuth } from "@/lib/auth/session";
import { NO_STORE_HEADERS } from "@/lib/db/api-errors";
import { getCanvasById, listCanvases } from "@/lib/db/canvas";
import { readTaskryDocument } from "@/lib/db/postgres";
import { handleShareRouteError } from "@/lib/db/share-route-errors";
import { listActiveShares, upsertShare } from "@/lib/db/shares";
import { upsertShareSchema } from "@/lib/validations/share";
import type { ActiveShareItem } from "@/types/share";

/** Lists all active public share links enriched with current canvas/note titles. */
export async function GET(request: Request) {
  const unauthorized = checkAppAuth(request);
  if (unauthorized) return unauthorized;

  try {
    const shares = await listActiveShares();
    if (shares.length === 0) {
      return NextResponse.json({ shares: [] }, { headers: NO_STORE_HEADERS });
    }

    const needsCanvases = shares.some((s) => s.resourceType === "canvas");
    const needsNotes = shares.some((s) => s.resourceType === "note");

    const [canvases, notesPayload] = await Promise.all([
      needsCanvases ? listCanvases() : Promise.resolve([]),
      needsNotes ? readTaskryDocument() : Promise.resolve(null),
    ]);

    const canvasTitles = new Map(canvases.map((c) => [c.id, c.title]));
    const noteTitles = new Map(
      (notesPayload?.document.notes ?? []).map((n) => [
        n.id,
        n.title.trim() || "Untitled Note",
      ]),
    );

    const enriched: ActiveShareItem[] = shares.map((share) => {
      if (share.resourceType === "canvas") {
        const title = canvasTitles.get(share.resourceId);
        return {
          ...share,
          resourceTitle: title ?? "Deleted canvas",
          resourceExists: title !== undefined,
        };
      }
      const title = noteTitles.get(share.resourceId);
      return {
        ...share,
        resourceTitle: title ?? "Deleted note",
        resourceExists: title !== undefined,
      };
    });

    return NextResponse.json(
      { shares: enriched },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    return handleShareRouteError(error);
  }
}

/** Creates, updates access (`view` / `edit`), or regenerates a share link for a canvas or note. */
export async function PUT(request: Request) {
  const unauthorized = checkAppAuth(request);
  if (unauthorized) return unauthorized;

  try {
    const raw: unknown = await request.json();
    const parsed = upsertShareSchema.parse(raw);

    let resourceTitle = "Untitled";
    if (parsed.resourceType === "canvas") {
      const canvas = await getCanvasById(parsed.resourceId);
      resourceTitle = canvas.title;
    } else {
      const { document } = await readTaskryDocument();
      const note = (document.notes ?? []).find(
        (n) => n.id === parsed.resourceId,
      );
      if (!note) {
        return NextResponse.json(
          { error: "Target note not found." },
          { status: 404, headers: NO_STORE_HEADERS },
        );
      }
      resourceTitle = note.title.trim() || "Untitled Note";
    }

    const share = await upsertShare(parsed);
    const item: ActiveShareItem = {
      ...share,
      resourceTitle,
      resourceExists: true,
    };

    return NextResponse.json({ share: item }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return handleShareRouteError(error);
  }
}
