import type { Task } from "@/types/taskry";

export type TaskStatsFilter = "total" | "completed" | "pending" | "overdue";

export interface ProductivityStats {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  weeklyCompletionPercent: number;
}

/** Filters and sorts tasks matching a productivity stats bucket. */
export function filterTasksByStats(
  tasks: Task[],
  filter: TaskStatsFilter,
  todayIso: string,
): Task[] {
  const filtered = tasks.filter((task) => {
    if (filter === "completed") return task.completed;
    if (filter === "pending") return !task.completed;
    if (filter === "overdue") {
      return !task.completed && Boolean(task.date && task.date < todayIso);
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filter === "total" && a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    const dateA = a.date ?? "9999-99-99";
    const dateB = b.date ?? "9999-99-99";
    if (dateA !== dateB) {
      return filter === "completed"
        ? dateB.localeCompare(dateA)
        : dateA.localeCompare(dateB);
    }
    return a.position - b.position;
  });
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
