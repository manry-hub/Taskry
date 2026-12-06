"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { saveLocalSyncState } from "@/lib/db/indexed-db";
import {
  loadInitialTaskryState,
  syncDocumentToRemote,
  type SyncConflict,
  type SyncStatus,
} from "@/lib/sync/engine";
import { reconcileDocuments } from "@/lib/sync/merge";
import { getTodayIsoDate } from "@/lib/utils/dates";
import { createNextRecurringTask } from "@/lib/utils/recurrence";
import { rollOverOldTasks } from "@/lib/utils/settings-effects";
import { createEmptyTaskryDocument } from "@/lib/validations/taskry";
import type {
  Task,
  TaskList,
  TaskryDocument,
  TaskrySettings,
} from "@/types/taskry";

export type WorkspaceView =
  | "week"
  | "today"
  | "upcoming"
  | "all"
  | "completed"
  | "settings"
  | `list:${string}`;

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Central state, IndexedDB persistence, debounced GitHub sync, and conflict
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

  useEffect(() => {
    latestDocRef.current = document;
    shaRef.current = sha;
  }, [document, sha]);

  const runSync = useCallback(async () => {
    if (isSyncingRef.current) return;
    isSyncingRef.current = true;
    setSyncStatus("saving");
    setSyncError(null);

    const result = await syncDocumentToRemote(
      latestDocRef.current,
      shaRef.current,
      lastSyncedDocRef.current,
    );

    isSyncingRef.current = false;

    switch (result.status) {
      case "saved":
        lastSyncedDocRef.current = result.document;
        setDocument(result.document);
        setSha(result.sha);
        setHasPendingChanges(false);
        setSyncStatus("saved");
        break;
      case "skipped":
        setHasPendingChanges(false);
        setSyncStatus("saved");
        break;
      case "offline":
        setSyncStatus("offline");
        break;
      case "conflict":
        setConflict(result.conflict);
        setSyncStatus("conflict");
        break;
      case "error":
        setSyncError(result.message);
        setSyncStatus("error");
        break;
    }
  }, []);

  const scheduleMutationSync = useCallback(
    (nextDoc: TaskryDocument) => {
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
      }, 800);
    },
    [runSync],
  );

  useEffect(() => {
    let active = true;
    void loadInitialTaskryState().then((initial) => {
      if (!active) return;
      let initialDoc = initial.document;
      let shouldSyncInitial = initial.hasPendingChanges;

      if (initialDoc.settings.autoMoveOldTasks) {
        const rolled = rollOverOldTasks(initialDoc.tasks, getTodayIsoDate());
        if (rolled.changed) {
          initialDoc = {
            ...initialDoc,
            tasks: rolled.tasks,
            metadata: {
              ...initialDoc.metadata,
              updatedAt: new Date().toISOString(),
            },
          };
          shouldSyncInitial = true;
        }
      }

      setDocument(initialDoc);
      setSha(initial.sha);
      setHasPendingChanges(shouldSyncInitial);
      setSyncStatus(initial.status);
      if (!shouldSyncInitial && initial.status === "saved") {
        lastSyncedDocRef.current = initialDoc;
      }
      if (shouldSyncInitial && (typeof navigator === "undefined" || navigator.onLine)) {
        latestDocRef.current = initialDoc;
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
      const trimmed = input.title.trim();
      if (!trimmed) return;

      mutateDocument((prev, nowIso) => {
        const targetDate = input.date ?? getTodayIsoDate();
        const sameDayCount = prev.tasks.filter(
          (t) => t.date === targetDate,
        ).length;
        const newTask: Task = {
          id: createId(),
          title: trimmed,
          description: "",
          date: targetDate,
          startTime: null,
          endTime: null,
          priority: input.priority ?? "none",
          color: null,
          completed: false,
          listId: input.listId ?? null,
          subtasks: [],
          recurringRule: null,
          position: sameDayCount,
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        return { ...prev, tasks: [...prev.tasks, newTask] };
      });
    },
    [mutateDocument],
  );

  const updateTask = useCallback(
    (taskId: string, patch: Partial<Task>) => {
      mutateDocument((prev, nowIso) => ({
        ...prev,
        tasks: prev.tasks.map((task) =>
          task.id === taskId ? { ...task, ...patch, updatedAt: nowIso } : task,
        ),
      }));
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

  const duplicateTask = useCallback(
    (taskId: string) => {
      mutateDocument((prev, nowIso) => {
        const source = prev.tasks.find((t) => t.id === taskId);
        if (!source) return prev;
        const copy: Task = {
          ...source,
          id: createId(),
          title: `${source.title} (Copy)`,
          completed: false,
          position: prev.tasks.length,
          subtasks: source.subtasks.map((s) => ({
            ...s,
            id: createId(),
            createdAt: nowIso,
            updatedAt: nowIso,
          })),
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        return { ...prev, tasks: [...prev.tasks, copy] };
      });
    },
    [mutateDocument],
  );

  const toggleTaskCompleted = useCallback(
    (taskId: string) => {
      mutateDocument((prev, nowIso) => {
        let nextOccurrence: Task | null = null;
        const updatedTasks = prev.tasks.map((task) => {
          if (task.id !== taskId) return task;
          const nextCompleted = !task.completed;
          const updated: Task = {
            ...task,
            completed: nextCompleted,
            updatedAt: nowIso,
          };
          if (nextCompleted && updated.recurringRule) {
            nextOccurrence = createNextRecurringTask(
              updated,
              prev.tasks,
              createId,
              nowIso,
            );
          }
          return updated;
        });

        if (nextOccurrence) {
          updatedTasks.push(nextOccurrence);
        }

        return { ...prev, tasks: updatedTasks };
      });
    },
    [mutateDocument],
  );

  const moveTaskToDateAndOrder = useCallback(
    (taskId: string, targetDate: string | null, targetIndex?: number) => {
      mutateDocument((prev, nowIso) => {
        const moving = prev.tasks.find((t) => t.id === taskId);
        if (!moving) return prev;

        const remaining = prev.tasks.filter((t) => t.id !== taskId);
        const sameDay = remaining
          .filter((t) => t.date === targetDate)
          .sort((a, b) => a.position - b.position);
        const otherDays = remaining.filter((t) => t.date !== targetDate);

        const insertAt =
          targetIndex === undefined
            ? sameDay.length
            : Math.max(0, Math.min(targetIndex, sameDay.length));

        const updatedMoving: Task = {
          ...moving,
          date: targetDate,
          updatedAt: nowIso,
        };

        sameDay.splice(insertAt, 0, updatedMoving);
        const reindexed = sameDay.map((t, idx) => ({ ...t, position: idx }));

        return {
          ...prev,
          tasks: [...otherDays, ...reindexed],
        };
      });
    },
    [mutateDocument],
  );

  const createList = useCallback(
    (input: { name: string; color: string; icon?: string | null }) => {
      const trimmed = input.name.trim();
      if (!trimmed) return;
      mutateDocument((prev, nowIso) => {
        const nextList: TaskList = {
          id: createId(),
          name: trimmed,
          color: input.color,
          icon: input.icon ?? null,
          position: prev.lists.length,
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        return { ...prev, lists: [...prev.lists, nextList] };
      });
    },
    [mutateDocument],
  );

  const updateList = useCallback(
    (listId: string, patch: Partial<TaskList>) => {
      mutateDocument((prev, nowIso) => ({
        ...prev,
        lists: prev.lists.map((list) =>
          list.id === listId ? { ...list, ...patch, updatedAt: nowIso } : list,
        ),
      }));
    },
    [mutateDocument],
  );

  const deleteList = useCallback(
    (listId: string) => {
      mutateDocument((prev, nowIso) => ({
        ...prev,
        lists: prev.lists.filter((list) => list.id !== listId),
        tasks: prev.tasks.map((task) =>
          task.listId === listId
            ? { ...task, listId: null, updatedAt: nowIso }
            : task,
        ),
      }));
    },
    [mutateDocument],
  );

  const updateSettings = useCallback(
    (patch: Partial<TaskrySettings>) => {
      mutateDocument((prev, nowIso) => {
        const nextSettings = { ...prev.settings, ...patch };
        let nextTasks = prev.tasks;
        if (patch.autoMoveOldTasks === true) {
          const rolled = rollOverOldTasks(prev.tasks, getTodayIsoDate(), nowIso);
          if (rolled.changed) {
            nextTasks = rolled.tasks;
          }
        }
        return {
          ...prev,
          settings: nextSettings,
          tasks: nextTasks,
        };
      });
    },
    [mutateDocument],
  );

  const clearAllData = useCallback(() => {
    mutateDocument((prev) => ({
      ...prev,
      lists: [],
      tasks: [],
    }));
  }, [mutateDocument]);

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
    duplicateTask,
    toggleTaskCompleted,
    moveTaskToDateAndOrder,
    createList,
    updateList,
    deleteList,
    updateSettings,
    clearAllData,
    importDocument,
    resolveConflict,
  };
}
