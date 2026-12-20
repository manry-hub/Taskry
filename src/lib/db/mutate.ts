import {
  DatabaseConflictError,
  readTaskryDocument,
  writeTaskryDocument,
} from "@/lib/db/postgres";
import type { TaskryDocument } from "@/types/taskry";

const MAX_RETRIES = 3;

/**
 * Reads, mutates, and writes the canonical TaskryDocument with automatic retry
 * on optimistic concurrency conflicts (409). Returns null from updater to skip writing.
 */
export async function mutateTaskryDocument<T>(
  updater: (
    doc: TaskryDocument,
    nowIso: string,
  ) => { document: TaskryDocument; result: T; changed?: boolean },
): Promise<{ result: T; sha: string }> {
  for (let attempt = 0; attempt < MAX_RETRIES; attempt += 1) {
    const { document: current, sha } = await readTaskryDocument();
    const nowIso = new Date().toISOString();
    const { document: next, result, changed = true } = updater(current, nowIso);

    if (!changed) {
      return { result, sha };
    }

    try {
      const saved = await writeTaskryDocument(
        {
          ...next,
          metadata: {
            ...next.metadata,
            updatedAt: nowIso,
          },
        },
        sha,
      );
      return { result, sha: saved.sha };
    } catch (error: unknown) {
      if (error instanceof DatabaseConflictError && attempt < MAX_RETRIES - 1) {
        continue;
      }
      throw error;
    }
  }

  throw new DatabaseConflictError();
}
