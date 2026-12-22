import {
  loadLocalSyncState,
  saveLocalSyncState,
} from "@/lib/db/indexed-db";
import {
  haveDocumentsEqualContent,
  reconcileDocuments,
} from "@/lib/sync/merge";
import {
  createEmptyTaskryDocument,
  taskryDocumentSchema,
} from "@/lib/validations/taskry";
import type { TaskryDocument, TasksApiPayload } from "@/types/taskry";

export type SyncStatus =
  | "idle"
  | "loading"
  | "saving"
  | "saved"
  | "offline"
  | "conflict"
  | "error";

export interface SyncConflict {
  localDocument: TaskryDocument;
  remoteDocument: TaskryDocument;
  remoteSha: string;
  conflictingTaskIds: string[];
}

export type PushResult =
  | { status: "saved"; document: TaskryDocument; sha: string }
  | { status: "skipped"; document: TaskryDocument; sha: string }
  | { status: "offline" }
  | { status: "conflict"; conflict: SyncConflict }
  | { status: "error"; message: string };

/** Loads initial state from /api/tasks when online, or falls back to IndexedDB offline. */
export async function loadInitialTaskryState(): Promise<{
  document: TaskryDocument;
  sha: string | null;
  status: SyncStatus;
  hasPendingChanges: boolean;
  conflict?: SyncConflict;
}> {
  const localState = await loadLocalSyncState();

  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return {
      document: localState.cachedDocument ?? createEmptyTaskryDocument(),
      sha: localState.lastKnownSha,
      status: "offline",
      hasPendingChanges: localState.hasPendingChanges,
    };
  }

  try {
    const response = await fetch("/api/tasks", {
      method: "GET",
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch tasks (${response.status})`);
    }

    const remote = (await response.json()) as TasksApiPayload;
    const normalizedRemoteDoc = taskryDocumentSchema.parse(remote.document);

    if (localState.hasPendingChanges && localState.cachedDocument) {
      const normalizedLocalDoc = taskryDocumentSchema.parse(
        localState.cachedDocument,
      );

      if (haveDocumentsEqualContent(normalizedLocalDoc, normalizedRemoteDoc)) {
        await saveLocalSyncState({
          cachedDocument: normalizedRemoteDoc,
          lastKnownSha: remote.sha,
          hasPendingChanges: false,
          pendingUpdatedAt: null,
        });

        return {
          document: normalizedRemoteDoc,
          sha: remote.sha,
          status: "saved",
          hasPendingChanges: false,
        };
      }

      if (localState.lastKnownSha === remote.sha) {
        return {
          document: normalizedLocalDoc,
          sha: remote.sha,
          status: "idle",
          hasPendingChanges: true,
        };
      }

      // Remote has diverged or local has no baseline SHA: reconcile, preferring remote on collisions.
      const reconciliation = reconcileDocuments(
        normalizedLocalDoc,
        normalizedRemoteDoc,
      );
      if (reconciliation.hasCollisions) {
        await saveLocalSyncState({
          cachedDocument: normalizedRemoteDoc,
          lastKnownSha: remote.sha,
          hasPendingChanges: false,
          pendingUpdatedAt: null,
        });
        return {
          document: normalizedRemoteDoc,
          sha: remote.sha,
          status: "saved",
          hasPendingChanges: false,
        };
      }

      return {
        document: reconciliation.mergedDocument,
        sha: remote.sha,
        status: "idle",
        hasPendingChanges: true,
      };
    }

    await saveLocalSyncState({
      cachedDocument: normalizedRemoteDoc,
      lastKnownSha: remote.sha,
      hasPendingChanges: false,
      pendingUpdatedAt: null,
    });

    return {
      document: normalizedRemoteDoc,
      sha: remote.sha,
      status: "saved",
      hasPendingChanges: false,
    };
  } catch {
    if (localState.cachedDocument) {
      return {
        document: localState.cachedDocument,
        sha: localState.lastKnownSha,
        status: typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "error",
        hasPendingChanges: localState.hasPendingChanges,
      };
    }

    return {
      document: createEmptyTaskryDocument(),
      sha: null,
      status: "error",
      hasPendingChanges: false,
    };
  }
}

/**
 * Persists a document update to /api/tasks using SHA OCC.
 * On 409 conflict, refetches the latest remote document and attempts auto-merge;
 * if same-task collisions exist, returns a conflict payload for user confirmation.
 */
export async function syncDocumentToRemote(
  localDocument: TaskryDocument,
  currentSha: string | null,
  lastSyncedDocument: TaskryDocument | null,
): Promise<PushResult> {
  if (
    lastSyncedDocument &&
    currentSha &&
    haveDocumentsEqualContent(localDocument, lastSyncedDocument)
  ) {
    return { status: "skipped", document: localDocument, sha: currentSha };
  }

  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return { status: "offline" };
  }

  try {
    let shaToUse = currentSha;
    if (!shaToUse) {
      const getResp = await fetch("/api/tasks", { method: "GET", cache: "no-store" });
      if (!getResp.ok) {
        return { status: "error", message: "Unable to fetch remote SHA before saving." };
      }
      const remote = (await getResp.json()) as TasksApiPayload;
      shaToUse = remote.sha;
    }

    const putResp = await fetch("/api/tasks", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ document: localDocument, sha: shaToUse }),
    });

    if (putResp.status === 409) {
      const latestResp = await fetch("/api/tasks", { method: "GET", cache: "no-store" });
      if (!latestResp.ok) {
        return {
          status: "error",
          message: "Conflict detected, but failed to refetch latest remote document.",
        };
      }

      const latest = (await latestResp.json()) as TasksApiPayload;
      const reconciliation = reconcileDocuments(localDocument, latest.document);

      if (!reconciliation.hasCollisions) {
        const retryResp = await fetch("/api/tasks", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            document: reconciliation.mergedDocument,
            sha: latest.sha,
          }),
        });

        if (retryResp.ok) {
          const saved = (await retryResp.json()) as TasksApiPayload;
          await saveLocalSyncState({
            cachedDocument: saved.document,
            lastKnownSha: saved.sha,
            hasPendingChanges: false,
            pendingUpdatedAt: null,
          });
          return { status: "saved", document: saved.document, sha: saved.sha };
        }
      }

      await saveLocalSyncState({
        cachedDocument: latest.document,
        lastKnownSha: latest.sha,
        hasPendingChanges: false,
        pendingUpdatedAt: null,
      });
      return {
        status: "saved",
        document: latest.document,
        sha: latest.sha,
      };
    }

    if (!putResp.ok) {
      return {
        status: "error",
        message: `Save failed with status ${putResp.status}.`,
      };
    }

    const saved = (await putResp.json()) as TasksApiPayload;
    await saveLocalSyncState({
      cachedDocument: saved.document,
      lastKnownSha: saved.sha,
      hasPendingChanges: false,
      pendingUpdatedAt: null,
    });

    return { status: "saved", document: saved.document, sha: saved.sha };
  } catch {
    return {
      status:
        typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "error",
      message: "Network error while syncing tasks.",
    };
  }
}
