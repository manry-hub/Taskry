import type { Task } from "@/types/taskry";

export interface ProductivityStats {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  weeklyCompletionPercent: number;
}

/** Computes summary productivity metrics across all tasks and the active week. */
export function computeProductivityStats(
  tasks: Task[],
  todayIso: string,
  weekDays: string[],
): ProductivityStats {
  const weekSet = new Set(weekDays);
  let total = 0;
  let completed = 0;
  let pending = 0;
  let overdue = 0;
  let weekTotal = 0;
  let weekCompleted = 0;

  for (const task of tasks) {
    total += 1;
    if (task.completed) {
      completed += 1;
    } else {
      pending += 1;
      if (task.date && task.date < todayIso) {
        overdue += 1;
      }
    }

    if (task.date && weekSet.has(task.date)) {
      weekTotal += 1;
      if (task.completed) {
        weekCompleted += 1;
      }
    }
  }

  const weeklyCompletionPercent =
    weekTotal === 0 ? 0 : Math.round((weekCompleted / weekTotal) * 100);

  return {
    total,
    completed,
    pending,
    overdue,
    weeklyCompletionPercent,
  };
}
