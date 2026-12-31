import { formatDayHeader } from "@/lib/utils/dates";
import type {
  Task,
  TaskActivityAction,
  TaskActivityEntry,
  TaskPriority,
  TimeFormat,
} from "@/types/taskry";

export const MAX_TASK_ACTIVITY_ENTRIES = 50;

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  none: "None",
  low: "Low",
  medium: "Medium",
  high: "High",
};

function truncateText(text: string, maxLength = 60): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxLength) return trimmed;
  return `${trimmed.slice(0, maxLength - 1).trimEnd()}…`;
}

function defaultIdFactory(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `act-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Formats an ISO calendar date (YYYY-MM-DD) concisely, e.g. "Dec 24". */
export function formatShortIsoDate(isoDate: string | null | undefined): string {
  if (!isoDate) return "Unscheduled";
  const { monthShort, dayNumber } = formatDayHeader(isoDate);
  return `${monthShort} ${dayNumber}`;
}

/** Creates a single validated-length TaskActivityEntry. */
export function createTaskActivityEntry(
  action: TaskActivityAction,
  message: string,
  at: string,
  createId: () => string = defaultIdFactory,
): TaskActivityEntry {
  return {
    id: createId(),
    action,
    message: message.slice(0, 300),
    at,
  };
}

/** Prepends new entries (newest-first) and caps history to MAX_TASK_ACTIVITY_ENTRIES. */
export function appendTaskActivity(
  existing: TaskActivityEntry[] | undefined,
  entries: TaskActivityEntry[],
): TaskActivityEntry[] {
  if (entries.length === 0) {
    return (existing ?? []).slice(0, MAX_TASK_ACTIVITY_ENTRIES);
  }
  return [...entries, ...(existing ?? [])].slice(0, MAX_TASK_ACTIVITY_ENTRIES);
}

/**
 * Compares previous and next task snapshots and generates concise activity log
 * entries describing every meaningful field and subtask change.
 */
export function buildTaskUpdateActivities(
  previous: Task,
  next: Task,
  nowIso: string,
  createId: () => string = defaultIdFactory,
): TaskActivityEntry[] {
  const entries: TaskActivityEntry[] = [];
  const push = (action: TaskActivityAction, message: string) => {
    entries.push(createTaskActivityEntry(action, message, nowIso, createId));
  };

  if (previous.completed !== next.completed) {
    push(
      next.completed ? "completed" : "reopened",
      next.completed ? "Marked task as completed" : "Reopened task",
    );
  }

  if (previous.title !== next.title) {
    push("updated", `Renamed task to "${truncateText(next.title)}"`);
  }

  if (previous.date !== next.date) {
    push(
      "moved",
      `Moved date: ${formatShortIsoDate(previous.date)} → ${formatShortIsoDate(next.date)}`,
    );
  }

  const prevStartDate = previous.startDate ?? null;
  const nextStartDate = next.startDate ?? null;
  if (
    prevStartDate !== nextStartDate &&
    !(prevStartDate === null && nextStartDate === previous.date)
  ) {
    push(
      "updated",
      `Updated start date: ${formatShortIsoDate(prevStartDate)} → ${formatShortIsoDate(nextStartDate)}`,
    );
  }

  const prevEndDate = previous.endDate ?? null;
  const nextEndDate = next.endDate ?? null;
  if (prevEndDate !== nextEndDate) {
    if (!nextEndDate) {
      push("updated", "Cleared end date");
    } else if (!prevEndDate) {
      push("updated", `Set end date to ${formatShortIsoDate(nextEndDate)}`);
    } else {
      push(
        "updated",
        `Updated end date: ${formatShortIsoDate(prevEndDate)} → ${formatShortIsoDate(nextEndDate)}`,
      );
    }
  }

  if (
    previous.startTime !== next.startTime ||
    previous.endTime !== next.endTime
  ) {
    push("updated", "Updated scheduled time");
  }

  if (previous.priority !== next.priority) {
    push(
      "updated",
      `Changed priority: ${PRIORITY_LABELS[previous.priority]} → ${PRIORITY_LABELS[next.priority]}`,
    );
  }

  if (previous.description !== next.description) {
    push("updated", "Updated notes");
  }

  const prevLink = previous.link ?? null;
  const nextLink = next.link ?? null;
  if (prevLink !== nextLink) {
    if (!nextLink) {
      push("updated", "Removed link");
    } else if (!prevLink) {
      push("updated", "Added link");
    } else {
      push("updated", "Updated link");
    }
  }

  if (previous.listId !== next.listId) {
    push("updated", "Updated list");
  }

  if (
    JSON.stringify(previous.recurringRule) !==
    JSON.stringify(next.recurringRule)
  ) {
    push(
      "updated",
      next.recurringRule ? "Updated recurrence" : "Removed recurrence",
    );
  }

  if (Boolean(previous.autoMoveToToday) !== Boolean(next.autoMoveToToday)) {
    push(
      "updated",
      next.autoMoveToToday ? "Turned auto-move on" : "Turned auto-move off",
    );
  }

  if (previous.color !== next.color) {
    push("updated", "Updated color");
  }

  const prevSubtasks = new Map(previous.subtasks.map((s) => [s.id, s]));
  const nextSubtasks = new Map(next.subtasks.map((s) => [s.id, s]));

  for (const sub of next.subtasks) {
    const oldSub = prevSubtasks.get(sub.id);
    if (!oldSub) {
      push("subtask_added", `Added subtask "${truncateText(sub.title)}"`);
    } else {
      if (oldSub.title !== sub.title) {
        push(
          "updated",
          `Renamed subtask "${truncateText(oldSub.title)}" → "${truncateText(sub.title)}"`,
        );
      }
      if (oldSub.completed !== sub.completed) {
        push(
          sub.completed ? "subtask_completed" : "subtask_reopened",
          `${sub.completed ? "Completed" : "Reopened"} subtask "${truncateText(sub.title)}"`,
        );
      }
    }
  }

  for (const oldSub of previous.subtasks) {
    if (!nextSubtasks.has(oldSub.id)) {
      push("subtask_deleted", `Deleted subtask "${truncateText(oldSub.title)}"`);
    }
  }

  const commonPrevOrder = previous.subtasks
    .filter((s) => nextSubtasks.has(s.id))
    .sort((a, b) => a.position - b.position)
    .map((s) => s.id);
  const commonNextOrder = next.subtasks
    .filter((s) => prevSubtasks.has(s.id))
    .sort((a, b) => a.position - b.position)
    .map((s) => s.id);
  if (
    commonPrevOrder.length > 1 &&
    commonPrevOrder.some((id, idx) => id !== commonNextOrder[idx])
  ) {
    push("updated", "Reordered subtasks");
  }

  return entries;
}

/**
 * Returns the task's activity log (newest-first), falling back to derived
 * createdAt/updatedAt entries for legacy tasks created before activity logging.
 */
export function getDisplayActivityLog(
  task: Pick<Task, "id" | "activityLog" | "createdAt" | "updatedAt">,
): TaskActivityEntry[] {
  if (task.activityLog && task.activityLog.length > 0) {
    return task.activityLog;
  }

  const fallback: TaskActivityEntry[] = [];
  if (task.updatedAt && task.updatedAt !== task.createdAt) {
    fallback.push({
      id: `${task.id}-legacy-updated`,
      action: "updated",
      message: "Last updated",
      at: task.updatedAt,
    });
  }
  fallback.push({
    id: `${task.id}-legacy-created`,
    action: "created",
    message: "Task created",
    at: task.createdAt,
  });
  return fallback;
}

/** Formats an ISO timestamp for compact display inside the Activity Log. */
export function formatActivityTimestamp(
  iso: string,
  timeFormat: TimeFormat = "24h",
): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;

  const datePart = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  const timePart = date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: timeFormat === "12h",
  });
  return `${datePart}, ${timePart}`;
}
