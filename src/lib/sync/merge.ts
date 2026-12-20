import type {
  Note,
  QuizSession,
  Task,
  TaskList,
  TaskryDocument,
} from "@/types/taskry";

export interface ReconciliationResult {
  mergedDocument: TaskryDocument;
  hasCollisions: boolean;
  conflictingTaskIds: string[];
  conflictingNoteIds: string[];
}

/**
 * Compares substantive document content (settings, lists, tasks, notes) while ignoring
 * metadata.updatedAt so no-op edits do not generate unnecessary remote writes.
 */
export function haveDocumentsEqualContent(
  a: TaskryDocument,
  b: TaskryDocument,
): boolean {
  return (
    JSON.stringify({
      schemaVersion: a.schemaVersion,
      settings: a.settings,
      lists: a.lists,
      tasks: a.tasks,
      notes: a.notes ?? [],
      quizSessions: a.quizSessions ?? [],
    }) ===
    JSON.stringify({
      schemaVersion: b.schemaVersion,
      settings: b.settings,
      lists: b.lists,
      tasks: b.tasks,
      notes: b.notes ?? [],
      quizSessions: b.quizSessions ?? [],
    })
  );
}

function mergeListsById(localLists: TaskList[], remoteLists: TaskList[]): TaskList[] {
  const map = new Map<string, TaskList>();
  for (const list of remoteLists) {
    map.set(list.id, list);
  }
  for (const localList of localLists) {
    const remoteList = map.get(localList.id);
    if (!remoteList || localList.updatedAt >= remoteList.updatedAt) {
      map.set(localList.id, localList);
    }
  }
  return Array.from(map.values()).sort((a, b) => a.position - b.position);
}

function mergeQuizSessionsById(
  localSessions: QuizSession[],
  remoteSessions: QuizSession[],
): QuizSession[] {
  const map = new Map<string, QuizSession>();
  for (const session of remoteSessions) {
    map.set(session.id, session);
  }
  for (const localSession of localSessions) {
    const remoteSession = map.get(localSession.id);
    if (!remoteSession || localSession.updatedAt >= remoteSession.updatedAt) {
      map.set(localSession.id, localSession);
    }
  }
  return Array.from(map.values()).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );
}

/**
 * Reconciles a local TaskryDocument against a newer remote document after HTTP 409.
 * Non-conflicting tasks (added or edited on only one side) are auto-merged.
 * When the same task ID was modified differently on both sides, it is flagged in
 * conflictingTaskIds so the UI can prompt "Keep Local / Use Remote".
 */
export function reconcileDocuments(
  localDoc: TaskryDocument,
  remoteDoc: TaskryDocument,
): ReconciliationResult {
  const remoteTasks = new Map<string, Task>();
  for (const task of remoteDoc.tasks) {
    remoteTasks.set(task.id, task);
  }

  const localTasks = new Map<string, Task>();
  for (const task of localDoc.tasks) {
    localTasks.set(task.id, task);
  }

  const mergedTasks: Task[] = [];
  const conflictingTaskIds: string[] = [];

  for (const localTask of localDoc.tasks) {
    const remoteTask = remoteTasks.get(localTask.id);
    if (!remoteTask) {
      mergedTasks.push(localTask);
      continue;
    }

    if (JSON.stringify(localTask) === JSON.stringify(remoteTask)) {
      mergedTasks.push(remoteTask);
      continue;
    }

    conflictingTaskIds.push(localTask.id);
    mergedTasks.push(
      localTask.updatedAt >= remoteTask.updatedAt ? localTask : remoteTask,
    );
  }

  for (const remoteTask of remoteDoc.tasks) {
    if (!localTasks.has(remoteTask.id)) {
      mergedTasks.push(remoteTask);
    }
  }

  const remoteNotes = new Map<string, Note>();
  for (const note of remoteDoc.notes ?? []) {
    remoteNotes.set(note.id, note);
  }
  const localNotes = new Map<string, Note>();
  for (const note of localDoc.notes ?? []) {
    localNotes.set(note.id, note);
  }

  const mergedNotes: Note[] = [];
  const conflictingNoteIds: string[] = [];

  for (const localNote of localDoc.notes ?? []) {
    const remoteNote = remoteNotes.get(localNote.id);
    if (!remoteNote) {
      mergedNotes.push(localNote);
      continue;
    }
    if (JSON.stringify(localNote) === JSON.stringify(remoteNote)) {
      mergedNotes.push(remoteNote);
      continue;
    }
    conflictingNoteIds.push(localNote.id);
    mergedNotes.push(
      localNote.updatedAt >= remoteNote.updatedAt ? localNote : remoteNote,
    );
  }

  for (const remoteNote of remoteDoc.notes ?? []) {
    if (!localNotes.has(remoteNote.id)) {
      mergedNotes.push(remoteNote);
    }
  }

  const nowIso = new Date().toISOString();
  const mergedSettings =
    localDoc.metadata.updatedAt >= remoteDoc.metadata.updatedAt
      ? localDoc.settings
      : remoteDoc.settings;

  const mergedDocument: TaskryDocument = {
    schemaVersion: 1,
    metadata: {
      createdAt:
        remoteDoc.metadata.createdAt <= localDoc.metadata.createdAt
          ? remoteDoc.metadata.createdAt
          : localDoc.metadata.createdAt,
      updatedAt: nowIso,
    },
    settings: mergedSettings,
    lists: mergeListsById(localDoc.lists, remoteDoc.lists),
    tasks: mergedTasks,
    notes: mergedNotes,
    quizSessions: mergeQuizSessionsById(
      localDoc.quizSessions ?? [],
      remoteDoc.quizSessions ?? [],
    ),
  };

  return {
    mergedDocument,
    hasCollisions:
      conflictingTaskIds.length > 0 || conflictingNoteIds.length > 0,
    conflictingTaskIds,
    conflictingNoteIds,
  };
}
