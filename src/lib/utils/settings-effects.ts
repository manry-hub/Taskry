import type { Subtask, Task, TimeFormat } from "@/types/taskry";

/**
 * Rolls uncompleted tasks with a past date (< todayIso) forward to todayIso.
 * Returns { tasks, changed } without mutating the input array.
 */
export function rollOverOldTasks(
  tasks: Task[],
  todayIso: string,
  nowIso: string = new Date().toISOString(),
): { tasks: Task[]; changed: boolean } {
  let changed = false;
  const nextTasks = tasks.map((task) => {
    if (!task.completed && task.date && task.date < todayIso) {
      changed = true;
      return { ...task, date: todayIso, updatedAt: nowIso };
    }
    return task;
  });
  return { tasks: nextTasks, changed };
}

/** Stably sorts tasks so completed items appear at the bottom when enabled. */
export function sortTasksWithCompletedLast(
  tasks: Task[],
  moveCompletedToBottom: boolean,
): Task[] {
  const ordered = [...tasks].sort((a, b) => a.position - b.position);
  if (!moveCompletedToBottom) return ordered;
  return [
    ...ordered.filter((t) => !t.completed),
    ...ordered.filter((t) => t.completed),
  ];
}

/** Stably sorts subtasks so completed items appear at the bottom when enabled. */
export function sortSubtasksWithCompletedLast(
  subtasks: Subtask[],
  moveCompletedSubtasksToBottom: boolean,
): Subtask[] {
  const ordered = [...subtasks].sort((a, b) => a.position - b.position);
  if (!moveCompletedSubtasksToBottom) return ordered;
  return [
    ...ordered.filter((s) => !s.completed),
    ...ordered.filter((s) => s.completed),
  ];
}

/** Formats an HH:mm 24-hour time string according to user preference. */
export function formatTaskTime(
  time24: string | null,
  timeFormat: TimeFormat,
): string | null {
  if (!time24) return null;
  if (timeFormat === "24h") return time24;

  const [hourStr, minuteStr] = time24.split(":");
  const hour24 = Number.parseInt(hourStr ?? "", 10);
  if (Number.isNaN(hour24)) return time24;

  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${minuteStr ?? "00"} ${period}`;
}
