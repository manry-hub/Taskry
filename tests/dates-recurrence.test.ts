import { describe, expect, it } from "vitest";
import { addDaysIso, getWeekDays, resolveWeekStartDay } from "@/lib/utils/dates";
import { computeProductivityStats } from "@/lib/utils/overview";
import {
  createNextRecurringTask,
  getNextOccurrenceDate,
} from "@/lib/utils/recurrence";
import type { Task } from "@/types/taskry";

function makeBaseTask(overrides: Partial<Task> = {}): Task {
  return {
    id: "t-1",
    title: "Standup",
    description: "",
    date: "2026-12-07",
    startTime: null,
    endTime: null,
    priority: "medium",
    color: null,
    completed: true,
    listId: null,
    subtasks: [],
    recurringRule: { frequency: "daily", interval: 1 },
    position: 0,
    createdAt: "2026-12-06T10:00:00.000Z",
    updatedAt: "2026-12-06T10:00:00.000Z",
    ...overrides,
  };
}

describe("Dates, recurrence, and overview stats", () => {
  it("computes a Monday-to-Sunday 7-day week", () => {
    const days = getWeekDays("2026-12-09", 1);
    expect(days).toEqual([
      "2026-12-07",
      "2026-12-08",
      "2026-12-09",
      "2026-12-10",
      "2026-12-11",
      "2026-12-12",
      "2026-12-13",
    ]);
    expect(addDaysIso("2026-12-31", 1)).toBe("2027-01-01");
    expect(resolveWeekStartDay("monday")).toBe(1);
    expect(resolveWeekStartDay("sunday")).toBe(0);
    expect(resolveWeekStartDay("today")).toBe(new Date().getDay());
  });

  it("skips weekends for weekdays recurrence", () => {
    expect(
      getNextOccurrenceDate("2026-12-11", { frequency: "weekdays", interval: 1 }),
    ).toBe("2026-12-14");
  });

  it("avoids duplicate recurring occurrences", () => {
    const completed = makeBaseTask();
    const existingNext = makeBaseTask({
      id: "t-2",
      date: "2026-12-08",
      completed: false,
    });

    const duplicate = createNextRecurringTask(
      completed,
      [completed, existingNext],
      () => "t-3",
    );
    expect(duplicate).toBeNull();
  });

  it("computes overview counts and weekly completion percentage", () => {
    const week = getWeekDays("2026-12-07", 1);
    const stats = computeProductivityStats(
      [
        makeBaseTask({ id: "1", date: "2026-12-07", completed: true }),
        makeBaseTask({ id: "2", date: "2026-12-08", completed: false }),
        makeBaseTask({ id: "3", date: "2026-12-01", completed: false }),
      ],
      "2026-12-07",
      week,
    );

    expect(stats).toEqual({
      total: 3,
      completed: 1,
      pending: 2,
      overdue: 1,
      weeklyCompletionPercent: 50,
    });
  });
});
