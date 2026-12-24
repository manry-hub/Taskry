"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { saveLocalSyncState } from "@/lib/db/indexed-db";
import {
  loadInitialTaskryState,
  syncDocumentToRemote,
  type SyncConflict,
  type SyncStatus,
} from "@/lib/sync/engine";
import {
  haveDocumentsEqualContent,
  reconcileDocuments,
} from "@/lib/sync/merge";
import {
  applyCreateList,
  applyCreateNote,
  applyCreateTask,
  applyDeleteList,
  applyDeleteQuizSession,
  applyDuplicateTask,
  applyMoveTaskToDateAndOrder,
  applySaveQuizSession,
  applyToggleSubtaskCompleted,
  applyToggleTaskCompleted,
  applyUpdateList,
  applyUpdateSettings,
  applyUpdateTask,
  createEntityId,
} from "@/lib/utils/document-mutations";
import { getTodayIsoDate } from "@/lib/utils/dates";
import { removeRecurringOccurrences } from "@/lib/utils/recurrence";
import { rollOverOldTasks } from "@/lib/utils/settings-effects";
import { createEmptyTaskryDocument } from "@/lib/validations/taskry";
import type {
  Note,
  QuizSession,
  Task,
  TaskList,
  TaskryDocument,
  TaskrySettings,
} from "@/types/taskry";

export type WorkspaceView = "week" | "notes" | "canvas" | "quiz" | "settings";

/**
 * Central state, IndexedDB persistence, debounced remote sync, and conflict
 * reconciliation hook for Taskry.
 */
export function useTaskry() {
  const [document, setDocument] = useState<TaskryDocument>(() =>
    createEmptyTaskryDocument(),
  );
  const [sha, setSha] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("loading");
  const [syncError, setSyncError] = useState<string | null>(null);
  const [conflict, setConflict] = useState<SyncConflict | null>(null);
  const [hasPendingChanges, setHasPendingChanges] = useState(false);

  const lastSyncedDocRef = useRef<TaskryDocument | null>(null);
  const latestDocRef = useRef<TaskryDocument>(document);
  const shaRef = useRef<string | null>(sha);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSyncingRef = useRef(false);
  const needsFollowUpSyncRef = useRef(false);
  const hasUserMutatedRef = useRef(false);

  useEffect(() => {
    latestDocRef.current = document;
    shaRef.current = sha;
  }, [document, sha]);

  const runSync = useCallback(async () => {
    if (isSyncingRef.current) {
      needsFollowUpSyncRef.current = true;
      return;
    }
    isSyncingRef.current = true;
    setSyncStatus("saving");
    setSyncError(null);

    try {
      while (true) {
        needsFollowUpSyncRef.current = false;
        const docToSync = latestDocRef.current;
        const shaToUse = shaRef.current;

        const result = await syncDocumentToRemote(
          docToSync,
          shaToUse,
          lastSyncedDocRef.current,
        );

        const hasNewerLocalEdits = !haveDocumentsEqualContent(
          latestDocRef.current,
          docToSync,
        );

        if (result.status === "saved") {
          lastSyncedDocRef.current = result.document;
          shaRef.current = result.sha;
          setSha(result.sha);

          if (hasNewerLocalEdits || needsFollowUpSyncRef.current) {
            await saveLocalSyncState({
              cachedDocument: latestDocRef.current,
              lastKnownSha: result.sha,
              hasPendingChanges: true,
              pendingUpdatedAt: latestDocRef.current.metadata.updatedAt,
            });
            setHasPendingChanges(true);
            continue;
          }

          if (!haveDocumentsEqualContent(result.document, docToSync)) {
            latestDocRef.current = result.document;
            setDocument(result.document);
          }
          setHasPendingChanges(false);
          setSyncStatus("saved");
          break;
        }

        if (result.status === "skipped") {
          if (hasNewerLocalEdits || needsFollowUpSyncRef.current) {
            continue;
          }
          setHasPendingChanges(false);
          setSyncStatus("saved");
          break;
        }

        if (result.status === "offline") {
          setSyncStatus("offline");
          break;
        }

        if (result.status === "conflict") {
          const remoteDoc = result.conflict.remoteDocument;
          const remoteSha = result.conflict.remoteSha;
          lastSyncedDocRef.current = remoteDoc;
          latestDocRef.current = remoteDoc;
          shaRef.current = remoteSha;
          setDocument(remoteDoc);
          setSha(remoteSha);
          setConflict(null);
          setHasPendingChanges(false);
          setSyncStatus("saved");
          await saveLocalSyncState({
            cachedDocument: remoteDoc,
            lastKnownSha: remoteSha,
            hasPendingChanges: false,
            pendingUpdatedAt: null,
          });
          break;
        }

        setSyncError(result.message);
        setSyncStatus("error");
        break;
      }
    } finally {
      isSyncingRef.current = false;
    }
  }, []);

  const scheduleMutationSync = useCallback(
    (nextDoc: TaskryDocument) => {
      hasUserMutatedRef.current = true;
      latestDocRef.current = nextDoc;
      setDocument(nextDoc);
      setHasPendingChanges(true);

      void saveLocalSyncState({
        cachedDocument: nextDoc,
        lastKnownSha: shaRef.current,
        hasPendingChanges: true,
        pendingUpdatedAt: nextDoc.metadata.updatedAt,
      });

      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setSyncStatus("offline");
        return;
      }

      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = setTimeout(() => {
        void runSync();
      }, 600);
    },
    [runSync],
  );

  useEffect(() => {
    let active = true;
    void loadInitialTaskryState().then((initial) => {
      if (!active) return;

      shaRef.current = initial.sha;
      setSha(initial.sha);

      if (hasUserMutatedRef.current) {
        void runSync();
        return;
      }

      const nowIso = new Date().toISOString();
      const rolled = rollOverOldTasks(
        initial.document.tasks,
        getTodayIsoDate(),
        nowIso,
        { onlyAutoMoveEnabled: true },
      );
      const initialDoc: TaskryDocument = rolled.changed
        ? {
            ...initial.document,
            tasks: rolled.tasks,
            metadata: { ...initial.document.metadata, updatedAt: nowIso },
          }
        : initial.document;
      const shouldSyncInitial =
        (initial.hasPendingChanges || rolled.changed) && !initial.conflict;

      latestDocRef.current = initialDoc;
      setDocument(initialDoc);
      setConflict(initial.conflict ?? null);
      setHasPendingChanges(initial.hasPendingChanges || rolled.changed);
      setSyncStatus(initial.status);
      if (!initial.hasPendingChanges && !rolled.changed && initial.status === "saved") {
        lastSyncedDocRef.current = initialDoc;
      }
      if (shouldSyncInitial && (typeof navigator === "undefined" || navigator.onLine)) {
        void runSync();
      }
    });

    return () => {
      active = false;
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [runSync]);

  useEffect(() => {
    const handleOnlineOrVisible = () => {
      if (
        (typeof navigator === "undefined" || navigator.onLine) &&
        hasPendingChanges
      ) {
        void runSync();
      } else if (typeof navigator !== "undefined" && !navigator.onLine) {
        setSyncStatus("offline");
      }
    };

    const handleOffline = () => setSyncStatus("offline");

    window.addEventListener("online", handleOnlineOrVisible);
    window.addEventListener("offline", handleOffline);
    window.document.addEventListener("visibilitychange", handleOnlineOrVisible);

    return () => {
      window.removeEventListener("online", handleOnlineOrVisible);
      window.removeEventListener("offline", handleOffline);
      window.document.removeEventListener("visibilitychange", handleOnlineOrVisible);
    };
  }, [hasPendingChanges, runSync]);

  const mutateDocument = useCallback(
    (updater: (prev: TaskryDocument, nowIso: string) => TaskryDocument) => {
      const nowIso = new Date().toISOString();
      const next = updater(latestDocRef.current, nowIso);
      scheduleMutationSync({
        ...next,
        metadata: {
          ...next.metadata,
          updatedAt: nowIso,
        },
      });
    },
    [scheduleMutationSync],
  );

  const createTask = useCallback(
    (input: {
      title: string;
      date?: string | null;
      listId?: string | null;
      priority?: Task["priority"];
    }) => {
      if (!input.title.trim()) return;
      mutateDocument((prev, nowIso) => applyCreateTask(prev, input, nowIso));
    },
    [mutateDocument],
  );

  const updateTask = useCallback(
    (taskId: string, patch: Partial<Task>) => {
      mutateDocument((prev, nowIso) =>
        applyUpdateTask(prev, taskId, patch, nowIso),
      );
    },
    [mutateDocument],
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      mutateDocument((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((task) => task.id !== taskId),
      }));
    },
    [mutateDocument],
  );

  const deleteRecurringSeries = useCallback(
    (taskId: string) => {
      mutateDocument((prev) => {
        const target = prev.tasks.find((t) => t.id === taskId);
        if (!target) return prev;
        return {
          ...prev,
          tasks: removeRecurringOccurrences(target, prev.tasks, true),
        };
      });
    },
    [mutateDocument],
  );

  const duplicateTask = useCallback(
    (taskId: string) => {
      mutateDocument((prev, nowIso) =>
        applyDuplicateTask(prev, taskId, nowIso),
      );
    },
    [mutateDocument],
  );

  const toggleTaskCompleted = useCallback(
    (taskId: string) => {
      mutateDocument((prev, nowIso) =>
        applyToggleTaskCompleted(prev, taskId, nowIso),
      );
    },
    [mutateDocument],
  );

  const toggleSubtaskCompleted = useCallback(
    (taskId: string, subtaskId: string) => {
      mutateDocument((prev, nowIso) =>
        applyToggleSubtaskCompleted(prev, taskId, subtaskId, nowIso),
      );
    },
    [mutateDocument],
  );

  const moveTaskToDateAndOrder = useCallback(
    (taskId: string, targetDate: string | null, targetIndex?: number) => {
      mutateDocument((prev, nowIso) =>
        applyMoveTaskToDateAndOrder(prev, taskId, targetDate, targetIndex, nowIso),
      );
    },
    [mutateDocument],
  );

  const createList = useCallback(
    (input: { name: string; color: string; icon?: string | null }) => {
      if (!input.name.trim()) return;
      mutateDocument((prev, nowIso) => applyCreateList(prev, input, nowIso));
    },
    [mutateDocument],
  );

  const updateList = useCallback(
    (listId: string, patch: Partial<TaskList>) => {
      mutateDocument((prev, nowIso) =>
        applyUpdateList(prev, listId, patch, nowIso),
      );
    },
    [mutateDocument],
  );

  const deleteList = useCallback(
    (listId: string) => {
      mutateDocument((prev, nowIso) => applyDeleteList(prev, listId, nowIso));
    },
    [mutateDocument],
  );

  const updateSettings = useCallback(
    (patch: Partial<TaskrySettings>) => {
      mutateDocument((prev, nowIso) =>
        applyUpdateSettings(prev, patch, nowIso),
      );
    },
    [mutateDocument],
  );

  const clearAllData = useCallback(() => {
    mutateDocument((prev) => ({
      ...prev,
      lists: [],
      tasks: [],
      notes: [],
    }));
  }, [mutateDocument]);

  const createNote = useCallback(
    (input?: { title?: string; content?: string; folder?: string | null }) => {
      const id = createEntityId();
      mutateDocument((prev, nowIso) => applyCreateNote(prev, id, input, nowIso));
      return id;
    },
    [mutateDocument],
  );

  const updateNote = useCallback(
    (noteId: string, patch: Partial<Note>) => {
      mutateDocument((prev, nowIso) => ({
        ...prev,
        notes: (prev.notes ?? []).map((note) =>
          note.id === noteId ? { ...note, ...patch, updatedAt: nowIso } : note,
        ),
      }));
    },
    [mutateDocument],
  );

  const deleteNote = useCallback(
    (noteId: string) => {
      mutateDocument((prev) => ({
        ...prev,
        notes: (prev.notes ?? []).filter((note) => note.id !== noteId),
      }));
    },
    [mutateDocument],
  );

  const toggleNotePinned = useCallback(
    (noteId: string) => {
      mutateDocument((prev, nowIso) => ({
        ...prev,
        notes: (prev.notes ?? []).map((note) =>
          note.id === noteId
            ? { ...note, pinned: !note.pinned, updatedAt: nowIso }
            : note,
        ),
      }));
    },
    [mutateDocument],
  );

  const importDocument = useCallback(
    (imported: TaskryDocument, mode: "replace" | "merge") => {
      mutateDocument((prev, nowIso) => {
        if (mode === "replace") {
          return {
            ...imported,
            metadata: { ...imported.metadata, updatedAt: nowIso },
          };
        }
        return reconcileDocuments(imported, prev).mergedDocument;
      });
    },
    [mutateDocument],
  );

  const resolveConflict = useCallback(
    async (choice: "local" | "remote") => {
      if (!conflict) return;

      if (choice === "remote") {
        lastSyncedDocRef.current = conflict.remoteDocument;
        latestDocRef.current = conflict.remoteDocument;
        shaRef.current = conflict.remoteSha;
        setDocument(conflict.remoteDocument);
        setSha(conflict.remoteSha);
        setHasPendingChanges(false);
        setConflict(null);
        setSyncStatus("saved");
        await saveLocalSyncState({
          cachedDocument: conflict.remoteDocument,
          lastKnownSha: conflict.remoteSha,
          hasPendingChanges: false,
          pendingUpdatedAt: null,
        });
        return;
      }

      const reconciled = reconcileDocuments(
        conflict.localDocument,
        conflict.remoteDocument,
      );
      const localTaskMap = new Map(
        conflict.localDocument.tasks.map((t) => [t.id, t]),
      );
      const localPreferredTasks = reconciled.mergedDocument.tasks.map((task) =>
        conflict.conflictingTaskIds.includes(task.id)
          ? (localTaskMap.get(task.id) ?? task)
          : task,
      );
      const resolvedDoc: TaskryDocument = {
        ...reconciled.mergedDocument,
        tasks: localPreferredTasks,
      };

      setSha(conflict.remoteSha);
      shaRef.current = conflict.remoteSha;
      setConflict(null);
      scheduleMutationSync(resolvedDoc);
    },
    [conflict, scheduleMutationSync],
  );

  const saveQuizSession = useCallback(
    (session: QuizSession) => {
      mutateDocument((prev, nowIso) =>
        applySaveQuizSession(prev, session, nowIso),
      );
    },
    [mutateDocument],
  );

  const deleteQuizSession = useCallback(
    (sessionId: string) => {
      mutateDocument((prev) => applyDeleteQuizSession(prev, sessionId));
    },
    [mutateDocument],
  );

  return {
    document,
    syncStatus,
    syncError,
    conflict,
    hasPendingChanges,
    runSync,
    createTask,
    updateTask,
    deleteTask,
    deleteRecurringSeries,
    duplicateTask,
    toggleTaskCompleted,
    toggleSubtaskCompleted,
    moveTaskToDateAndOrder,
    createList,
    updateList,
    deleteList,
    updateSettings,
    clearAllData,
    createNote,
    updateNote,
    deleteNote,
    toggleNotePinned,
    saveQuizSession,
    deleteQuizSession,
    importDocument,
    resolveConflict,
  };
}
