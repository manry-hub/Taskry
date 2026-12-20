import { NextResponse } from "next/server";
import { checkV1ApiAuth } from "@/lib/db/api-auth";
import { handleV1RouteError, NO_STORE_HEADERS } from "@/lib/db/api-errors";
import { mutateTaskryDocument } from "@/lib/db/mutate";
import { readTaskryDocument } from "@/lib/db/postgres";
import { applyUpdateTask } from "@/lib/utils/document-mutations";
import { sanitizeExternalUrl } from "@/lib/utils/settings-effects";
import { quickUpdateTaskSchema } from "@/lib/validations/taskry";
import type { Task } from "@/types/taskry";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/** Fetches a single task by ID. */
export async function GET(
  request: Request,
  context: RouteContext,
): Promise<NextResponse> {
  const authError = checkV1ApiAuth(request);
  if (authError) return authError;

  try {
    const { id } = await context.params;
    const { document, sha } = await readTaskryDocument();
    const task = document.tasks.find((t) => t.id === id);

    if (!task) {
      return NextResponse.json(
        { error: "Task not found." },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }

    return NextResponse.json(
      { task, sha },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch (error: unknown) {
    return handleV1RouteError(error);
  }
}

/** Partially updates a single task by ID with optimistic concurrency retry. */
export async function PATCH(
  request: Request,
  context: RouteContext,
): Promise<NextResponse> {
  const authError = checkV1ApiAuth(request);
  if (authError) return authError;

  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const input = quickUpdateTaskSchema.parse(body);

    const patch: Partial<Task> = {
      ...input,
      ...(input.link !== undefined
        ? { link: sanitizeExternalUrl(input.link) }
        : {}),
    };

    const { result: updatedTask, sha } = await mutateTaskryDocument<Task | null>(
      (doc, nowIso) => {
        const exists = doc.tasks.some((t) => t.id === id);
        if (!exists) {
          return { document: doc, result: null, changed: false };
        }

        const nextDoc = applyUpdateTask(doc, id, patch, nowIso);
        const task = nextDoc.tasks.find((t) => t.id === id) ?? null;
        return { document: nextDoc, result: task };
      },
    );

    if (!updatedTask) {
      return NextResponse.json(
        { error: "Task not found." },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }

    return NextResponse.json(
      { task: updatedTask, sha },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch (error: unknown) {
    return handleV1RouteError(error);
  }
}

/** Deletes a single task by ID with optimistic concurrency retry. */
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
        const nextTasks = doc.tasks.filter((t) => t.id !== id);
        if (nextTasks.length === doc.tasks.length) {
          return { document: doc, result: false, changed: false };
        }
        return {
          document: { ...doc, tasks: nextTasks },
          result: true,
        };
      },
    );

    if (!deleted) {
      return NextResponse.json(
        { error: "Task not found." },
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
