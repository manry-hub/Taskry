import { addDaysIso, diffDaysIso, getTodayIsoDate } from "@/lib/utils/dates";
import {
  createNextRecurringTask,
  materializeRecurringOccurrences,
  removeRecurringOccurrences,
} from "@/lib/utils/recurrence";
import { rollOverOldTasks } from "@/lib/utils/settings-effects";
import {
  appendTaskActivity,
  buildTaskUpdateActivities,
  createTaskActivityEntry,
  formatShortIsoDate,
} from "@/lib/utils/task-activity";
import type {
  Note,
  QuizSession,
  Task,
  TaskList,
  TaskryDocument,
  TaskrySettings,
} from "@/types/taskry";

/** Generates a unique client ID for tasks, subtasks, lists, and notes. */
export function createEntityId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function applyCreateTask(
  prev: TaskryDocument,
  input: {
    title: string;
    date?: string | null;
    listId?: string | null;
    priority?: Task["priority"];
  },
  nowIso: string,
): TaskryDocument {
  const trimmed = input.title.trim();
  if (!trimmed) return prev;

  const targetDate = input.date ?? getTodayIsoDate();
  const sameDayCount = prev.tasks.filter((t) => t.date === targetDate).length;
  const newTask: Task = {
    id: createEntityId(),
    title: trimmed,
    description: "",
    date: targetDate,
    startDate: targetDate,
    startTime: null,
    endTime: null,
    priority: input.priority ?? "none",
    color: "#3b82f6",
    completed: false,
    listId: input.listId ?? null,
    subtasks: [],
    recurringRule: null,
    recurringGroupId: null,
    link: null,
    position: sameDayCount,
    activityLog: [
      createTaskActivityEntry("created", "Task created", nowIso, createEntityId),
    ],
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  return { ...prev, tasks: [...prev.tasks, newTask] };
}

export function applyUpdateTask(
  prev: TaskryDocument,
  taskId: string,
  patch: Partial<Task>,
  nowIso: string,
): TaskryDocument {
  const previousTask = prev.tasks.find((t) => t.id === taskId);
  if (!previousTask) return prev;

  const baseTasks = previousTask.recurringRule
    ? removeRecurringOccurrences(previousTask, prev.tasks, false)
    : prev.tasks;

  let updatedSource: Task | null = null;
  const nextTasks = baseTasks.map((task) => {
    if (task.id !== taskId) return task;
    const nextRecurringRule =
      patch.recurringRule !== undefined
        ? patch.recurringRule
        : task.recurringRule;
    const nextGroupId =
      nextRecurringRule === null
        ? null
        : (task.recurringGroupId ?? createEntityId());

    const prevStartDate = task.startDate ?? task.date;
    const nextStartDate =
      patch.startDate !== undefined ? patch.startDate : prevStartDate;
    const startDateExplicitlyChanged =
      patch.startDate !== undefined && patch.startDate !== prevStartDate;

    const candidateEndDate =
      patch.endDate !== undefined ? patch.endDate : (task.endDate ?? null);
    const hasEndDate = Boolean(candidateEndDate);
    const nextAutoMoveToToday = hasEndDate
      ? true
      : (patch.autoMoveToToday ?? task.autoMoveToToday ?? false);
    const wasAutoMoveEnabled = Boolean(task.autoMoveToToday || task.endDate);
    const todayIso = getTodayIsoDate();
    let nextDate =
      patch.date !== undefined
        ? patch.date
        : startDateExplicitlyChanged
          ? nextStartDate
          : task.date;
    const shouldCheckRollover =
      nextAutoMoveToToday &&
      (!wasAutoMoveEnabled || hasEndDate || startDateExplicitlyChanged);
    if (
      shouldCheckRollover &&
      !(patch.completed ?? task.completed) &&
      nextDate &&
      nextDate < todayIso
    ) {
      const targetDate =
        candidateEndDate && todayIso > candidateEndDate
          ? candidateEndDate
          : todayIso;
      if (targetDate > nextDate) {
        nextDate = targetDate;
      }
    }
    const baseUpdated: Task = {
      ...task,
      ...patch,
      date: nextDate,
      startDate: nextStartDate,
      endDate: candidateEndDate,
      autoMoveToToday: nextAutoMoveToToday,
      recurringRule: nextRecurringRule,
      recurringGroupId: nextGroupId,
      updatedAt: nowIso,
    };
    const updateEntries = buildTaskUpdateActivities(
      task,
      baseUpdated,
      nowIso,
      createEntityId,
    );
    const updated: Task =
      updateEntries.length > 0
        ? {
            ...baseUpdated,
            activityLog: appendTaskActivity(task.activityLog, updateEntries),
          }
        : baseUpdated;
    updatedSource = updated;
    return updated;
  });

  if (
    updatedSource &&
    (updatedSource as Task).recurringRule &&
    (updatedSource as Task).date
  ) {
    const generated = materializeRecurringOccurrences(
      updatedSource as Task,
      nextTasks,
      30,
      createEntityId,
      nowIso,
    );
    if (generated.length > 0) {
      nextTasks.push(...generated);
    }
  }

  return { ...prev, tasks: nextTasks };
}

export function applyDuplicateTask(
  prev: TaskryDocument,
  taskId: string,
  nowIso: string,
): TaskryDocument {
  const source = prev.tasks.find((t) => t.id === taskId);
  if (!source) return prev;
  const copy: Task = {
    ...source,
    id: createEntityId(),
    title: `${source.title} (Copy)`,
    startDate: source.startDate ?? source.date,
    completed: false,
    position: prev.tasks.length,
    subtasks: source.subtasks.map((s) => ({
      ...s,
      id: createEntityId(),
      createdAt: nowIso,
      updatedAt: nowIso,
    })),
    activityLog: [
      createTaskActivityEntry(
        "created",
        `Duplicated from "${source.title.slice(0, 60)}"`,
        nowIso,
        createEntityId,
      ),
    ],
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  return { ...prev, tasks: [...prev.tasks, copy] };
}

export function applyToggleTaskCompleted(
  prev: TaskryDocument,
  taskId: string,
  nowIso: string,
): TaskryDocument {
  let nextOccurrence: Task | null = null;
  const updatedTasks = prev.tasks.map((task) => {
    if (task.id !== taskId) return task;
    const nextCompleted = !task.completed;
    const entry = createTaskActivityEntry(
      nextCompleted ? "completed" : "reopened",
      nextCompleted ? "Marked task as completed" : "Reopened task",
      nowIso,
      createEntityId,
    );
    const updated: Task = {
      ...task,
      completed: nextCompleted,
      activityLog: appendTaskActivity(task.activityLog, [entry]),
      updatedAt: nowIso,
    };
    if (nextCompleted && updated.recurringRule) {
      nextOccurrence = createNextRecurringTask(
        updated,
        prev.tasks,
        createEntityId,
        nowIso,
      );
    }
    return updated;
  });

  if (nextOccurrence) {
    updatedTasks.push(nextOccurrence);
  }

  return { ...prev, tasks: updatedTasks };
}

export function applyToggleSubtaskCompleted(
  prev: TaskryDocument,
  taskId: string,
  subtaskId: string,
  nowIso: string,
): TaskryDocument {
  return {
    ...prev,
    tasks: prev.tasks.map((task) => {
      if (task.id !== taskId) return task;
      const targetSub = task.subtasks.find((sub) => sub.id === subtaskId);
      const nextSubtasks = task.subtasks.map((sub) =>
        sub.id === subtaskId
          ? { ...sub, completed: !sub.completed, updatedAt: nowIso }
          : sub,
      );
      const entry = targetSub
        ? createTaskActivityEntry(
            !targetSub.completed ? "subtask_completed" : "subtask_reopened",
            `${!targetSub.completed ? "Completed" : "Reopened"} subtask "${targetSub.title.slice(0, 60)}"`,
            nowIso,
            createEntityId,
          )
        : null;
      return {
        ...task,
        subtasks: nextSubtasks,
        activityLog: entry
          ? appendTaskActivity(task.activityLog, [entry])
          : task.activityLog,
        updatedAt: nowIso,
      };
    }),
  };
}

export function applyMoveTaskToDateAndOrder(
  prev: TaskryDocument,
  taskId: string,
  targetDate: string | null,
  targetIndex: number | undefined,
  nowIso: string,
): TaskryDocument {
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

  let nextEndDate = moving.endDate ?? null;
  if (moving.endDate && moving.date && targetDate) {
    if (moving.endDate > moving.date) {
      const deltaDays = diffDaysIso(moving.date, targetDate);
      nextEndDate = addDaysIso(moving.endDate, deltaDays);
    } else {
      nextEndDate = null;
    }
  } else if (!targetDate) {
    nextEndDate = null;
  }

  const dateChanged = moving.date !== targetDate;
  const moveEntry = dateChanged
    ? createTaskActivityEntry(
        "moved",
        `Moved date: ${formatShortIsoDate(moving.date)} → ${formatShortIsoDate(targetDate)}`,
        nowIso,
        createEntityId,
      )
    : null;

  const updatedMoving: Task = {
    ...moving,
    startDate: moving.startDate ?? moving.date,
    date: targetDate,
    endDate: nextEndDate,
    activityLog: moveEntry
      ? appendTaskActivity(moving.activityLog, [moveEntry])
      : moving.activityLog,
    updatedAt: nowIso,
  };

  sameDay.splice(insertAt, 0, updatedMoving);
  const reindexed = sameDay.map((t, idx) => ({ ...t, position: idx }));

  return { ...prev, tasks: [...otherDays, ...reindexed] };
}

export function applyCreateList(
  prev: TaskryDocument,
  input: { name: string; color: string; icon?: string | null },
  nowIso: string,
): TaskryDocument {
  const trimmed = input.name.trim();
  if (!trimmed) return prev;
  const nextList: TaskList = {
    id: createEntityId(),
    name: trimmed,
    color: input.color,
    icon: input.icon ?? null,
    position: prev.lists.length,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  return { ...prev, lists: [...prev.lists, nextList] };
}

export function applyUpdateList(
  prev: TaskryDocument,
  listId: string,
  patch: Partial<TaskList>,
  nowIso: string,
): TaskryDocument {
  return {
    ...prev,
    lists: prev.lists.map((list) =>
      list.id === listId ? { ...list, ...patch, updatedAt: nowIso } : list,
    ),
  };
}

export function applyDeleteList(
  prev: TaskryDocument,
  listId: string,
  nowIso: string,
): TaskryDocument {
  return {
    ...prev,
    lists: prev.lists.filter((list) => list.id !== listId),
    tasks: prev.tasks.map((task) =>
      task.listId === listId ? { ...task, listId: null, updatedAt: nowIso } : task,
    ),
  };
}

export function applyUpdateSettings(
  prev: TaskryDocument,
  patch: Partial<TaskrySettings>,
  nowIso: string,
): TaskryDocument {
  const nextSettings = { ...prev.settings, ...patch };
  let nextTasks = prev.tasks;
  if (patch.autoMoveOldTasks === true) {
    const rolled = rollOverOldTasks(prev.tasks, getTodayIsoDate(), nowIso, {
      onlyAutoMoveEnabled: true,
    });
    if (rolled.changed) {
      nextTasks = rolled.tasks;
    }
  }
  return { ...prev, settings: nextSettings, tasks: nextTasks };
}

export function applyCreateNote(
  prev: TaskryDocument,
  id: string,
  input: { title?: string; content?: string; folder?: string | null } | undefined,
  nowIso: string,
): TaskryDocument {
  const nextNote: Note = {
    id,
    title: input?.title?.trim() || "Untitled Note",
    content: input?.content ?? "",
    folder: input?.folder ?? null,
    pinned: false,
    color: null,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  return { ...prev, notes: [nextNote, ...(prev.notes ?? [])] };
}

export function applySaveQuizSession(
  prev: TaskryDocument,
  session: QuizSession,
  nowIso: string,
): TaskryDocument {
  const existing = prev.quizSessions ?? [];
  const stamped: QuizSession = { ...session, updatedAt: nowIso };
  const idx = existing.findIndex((item) => item.id === stamped.id);
  const nextSessions =
    idx >= 0
      ? existing.map((item, i) => (i === idx ? stamped : item))
      : [stamped, ...existing];
  return { ...prev, quizSessions: nextSessions };
}

export function applyDeleteQuizSession(
  prev: TaskryDocument,
  sessionId: string,
): TaskryDocument {
  const existing = prev.quizSessions ?? [];
  return {
    ...prev,
    quizSessions: existing.filter((item) => item.id !== sessionId),
  };
}
