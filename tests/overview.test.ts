import { describe, expect, it } from "vitest";
import {
  computeProductivityStats,
  filterTasksByStats,
} from "@/lib/utils/overview";
import type { Task } from "@/types/taskry";

function makeTask(overrides: Partial<Task> & { id: string }): Task {
  return {
    title: overrides.id,
    description: "",
    date: null,
    startTime: null,
    endTime: null,
    priority: "none",
    color: null,
    completed: false,
    listId: null,
    subtasks: [],
    recurringRule: null,
    position: 0,
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("filterTasksByStats", () => {
  const todayIso = "2026-12-22";
  const weekDays = [
    "2026-12-21",
    "2026-12-22",
    "2026-12-23",
    "2026-12-24",
    "2026-12-25",
    "2026-12-26",
    "2026-12-27",
  ];

  const tasks: Task[] = [
    makeTask({ id: "overdue-new", date: "2026-12-20", completed: false, position: 1 }),
    makeTask({ id: "overdue-old", date: "2026-12-10", completed: false, position: 0 }),
    makeTask({ id: "today-pending", date: "2026-12-22", completed: false, position: 0 }),
    makeTask({ id: "unscheduled-pending", date: null, completed: false, position: 0 }),
    makeTask({ id: "done-old", date: "2026-12-05", completed: true, position: 0 }),
    makeTask({ id: "done-recent", date: "2026-12-21", completed: true, position: 0 }),
  ];

  it("matches counts returned by computeProductivityStats", () => {
    const stats = computeProductivityStats(tasks, todayIso, weekDays);

    expect(filterTasksByStats(tasks, "total", todayIso)).toHaveLength(stats.total);
    expect(filterTasksByStats(tasks, "completed", todayIso)).toHaveLength(stats.completed);
    expect(filterTasksByStats(tasks, "pending", todayIso)).toHaveLength(stats.pending);
    expect(filterTasksByStats(tasks, "overdue", todayIso)).toHaveLength(stats.overdue);
  });

  it("excludes today, unscheduled, and completed tasks from overdue", () => {
    const overdue = filterTasksByStats(tasks, "overdue", todayIso);
    expect(overdue.map((t) => t.id)).toEqual(["overdue-old", "overdue-new"]);
  });

  it("sorts completed tasks newest-first and pending tasks oldest-first with unscheduled last", () => {
    expect(
      filterTasksByStats(tasks, "completed", todayIso).map((t) => t.id),
    ).toEqual(["done-recent", "done-old"]);

    expect(
      filterTasksByStats(tasks, "pending", todayIso).map((t) => t.id),
    ).toEqual(["overdue-old", "overdue-new", "today-pending", "unscheduled-pending"]);
  });

  it("places incomplete tasks before completed tasks in total view", () => {
    expect(
      filterTasksByStats(tasks, "total", todayIso).map((t) => t.id),
    ).toEqual([
      "overdue-old",
      "overdue-new",
      "today-pending",
      "unscheduled-pending",
      "done-old",
      "done-recent",
    ]);
  });
});
