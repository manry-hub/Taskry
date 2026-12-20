import { NextResponse } from "next/server";
import { checkV1ApiAuth } from "@/lib/db/api-auth";
import { handleV1RouteError, NO_STORE_HEADERS } from "@/lib/db/api-errors";
import { mutateTaskryDocument } from "@/lib/db/mutate";
import { readTaskryDocument } from "@/lib/db/postgres";
import { applyCreateTask } from "@/lib/utils/document-mutations";
import { sanitizeExternalUrl } from "@/lib/utils/settings-effects";
import { quickCreateTaskSchema } from "@/lib/validations/taskry";
import type { Task } from "@/types/taskry";

const DEFAULT_LIMIT = 100;
const MAX_LIMIT = 500;

/** Lists tasks with optional date, completed, listId, and limit query filters. */
export async function GET(request: Request): Promise<NextResponse> {
  const authError = checkV1ApiAuth(request);
  if (authError) return authError;

  try {
    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get("date");
    const completedParam = searchParams.get("completed");
    const listIdParam = searchParams.get("listId");
    const limitParam = searchParams.get("limit");

    const parsedLimit = limitParam ? Number.parseInt(limitParam, 10) : DEFAULT_LIMIT;
    const limit =
      Number.isInteger(parsedLimit) && parsedLimit > 0
        ? Math.min(parsedLimit, MAX_LIMIT)
        : DEFAULT_LIMIT;

    const { document, sha } = await readTaskryDocument();
    let tasks = document.tasks;

    if (dateParam) {
      tasks = tasks.filter((t) => t.date === dateParam);
    }
    if (completedParam === "true" || completedParam === "false") {
      const wantCompleted = completedParam === "true";
      tasks = tasks.filter((t) => t.completed === wantCompleted);
    }
    if (listIdParam) {
      tasks = tasks.filter((t) => t.listId === listIdParam);
    }

    const total = tasks.length;
    const sliced = tasks.slice(0, limit);

    return NextResponse.json(
      { tasks: sliced, count: sliced.length, total, sha },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch (error: unknown) {
    return handleV1RouteError(error);
  }
}

/** Creates a single task using optimistic concurrency retry. */
export async function POST(request: Request): Promise<NextResponse> {
  const authError = checkV1ApiAuth(request);
  if (authError) return authError;

  try {
    const body: unknown = await request.json();
    const input = quickCreateTaskSchema.parse(body);

    const { result: createdTask, sha } = await mutateTaskryDocument<Task>(
      (doc, nowIso) => {
        const withCreated = applyCreateTask(
          doc,
          {
            title: input.title,
            date: input.date,
            listId: input.listId,
            priority: input.priority,
          },
          nowIso,
        );

        const baseTask = withCreated.tasks[withCreated.tasks.length - 1];
        const enriched: Task = {
          ...baseTask,
          description: input.description ?? baseTask.description,
          startTime: input.startTime !== undefined ? input.startTime : baseTask.startTime,
          endTime: input.endTime !== undefined ? input.endTime : baseTask.endTime,
          color: input.color !== undefined ? input.color : baseTask.color,
          link:
            input.link !== undefined
              ? sanitizeExternalUrl(input.link)
              : baseTask.link,
        };

        const tasks = [
          ...withCreated.tasks.slice(0, -1),
          enriched,
        ];

        return {
          document: { ...withCreated, tasks },
          result: enriched,
        };
      },
    );

    return NextResponse.json(
      { task: createdTask, sha },
      { status: 201, headers: NO_STORE_HEADERS },
    );
  } catch (error: unknown) {
    return handleV1RouteError(error);
  }
}
