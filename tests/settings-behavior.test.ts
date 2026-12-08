import { describe, expect, it } from "vitest";
import {
  formatTaskTime,
  getTaskTimeWindowStatus,
  getTimeSlotOptions,
  rollOverOldTasks,
  sanitizeExternalUrl,
  sortSubtasksWithCompletedLast,
  sortTasksWithCompletedLast,
} from "@/lib/utils/settings-effects";
import { taskryDocumentSchema } from "@/lib/validations/taskry";
import type { Subtask, Task } from "@/types/taskry";

function makeTask(id: string, overrides: Partial<Task> = {}): Task {
  return {
    id,
    title: `Task ${id}`,
    description: "",
    date: "2026-12-06",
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

function makeSubtask(id: string, completed: boolean, position: number): Subtask {
  return {
    id,
    title: `Sub ${id}`,
    completed,
    position,
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
  };
}

describe("Settings behavior & backward compatibility", () => {
  it("hydrates legacy v1 documents with new settings defaults", () => {
    const legacyDoc = {
      schemaVersion: 1,
      metadata: {
        createdAt: "2026-12-06T00:00:00.000Z",
        updatedAt: "2026-12-06T00:00:00.000Z",
      },
      settings: {
        theme: "system",
        weekStartsOn: 1,
        timeFormat: "24h",
      },
      lists: [],
      tasks: [],
    };

    const parsed = taskryDocumentSchema.parse(legacyDoc);
    expect(parsed.settings.showCalendar).toBe(true);
    expect(parsed.settings.showCustomLists).toBe(true);
    expect(parsed.settings.autoMoveOldTasks).toBe(false);
    expect(parsed.settings.calendarColumns).toBe(7);
    expect(parsed.settings.customListColumns).toBe(1);
  });

  it("rolls over only uncompleted past-due tasks to today", () => {
    const tasks = [
      makeTask("old-open", { date: "2026-12-04", completed: false }),
      makeTask("old-done", { date: "2026-12-04", completed: true }),
      makeTask("future", { date: "2026-12-08", completed: false }),
    ];

    const result = rollOverOldTasks(tasks, "2026-12-06", "2026-12-06T10:00:00.000Z");
    expect(result.changed).toBe(true);
    expect(result.tasks.find((t) => t.id === "old-open")?.date).toBe("2026-12-06");
    expect(result.tasks.find((t) => t.id === "old-done")?.date).toBe("2026-12-04");
    expect(result.tasks.find((t) => t.id === "future")?.date).toBe("2026-12-08");
  });

  it("moves completed tasks and subtasks to bottom when enabled", () => {
    const sortedTasks = sortTasksWithCompletedLast(
      [
        makeTask("1", { completed: true, position: 0 }),
        makeTask("2", { completed: false, position: 1 }),
      ],
      true,
    );
    expect(sortedTasks.map((t) => t.id)).toEqual(["2", "1"]);

    const sortedSubs = sortSubtasksWithCompletedLast(
      [makeSubtask("a", true, 0), makeSubtask("b", false, 1)],
      true,
    );
    expect(sortedSubs.map((s) => s.id)).toEqual(["b", "a"]);
  });

  it("formats 24h and 12h task times", () => {
    expect(formatTaskTime("14:30", "24h")).toBe("14:30");
    expect(formatTaskTime("14:30", "12h")).toBe("2:30 PM");
    expect(formatTaskTime("00:05", "12h")).toBe("12:05 AM");
  });

  it("sanitizes external URLs and generates time slots", () => {
    expect(sanitizeExternalUrl("https://example.com/docs")).toBe(
      "https://example.com/docs",
    );
    expect(sanitizeExternalUrl("example.com/task")).toBe(
      "https://example.com/task",
    );
    expect(sanitizeExternalUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeExternalUrl("   ")).toBeNull();

    const slots12h = getTimeSlotOptions("12h", 30);
    expect(slots12h).toHaveLength(48);
    expect(slots12h[0]).toEqual({ value: "00:00", label: "12:00 AM" });
    expect(slots12h[27]).toEqual({ value: "13:30", label: "1:30 PM" });
  });

  it("computes upcoming, active countdown, and ended task timer states", () => {
    const startMs = new Date(2026, 11, 8, 10, 0, 0).getTime();
    const activeMs = new Date(2026, 11, 8, 10, 45, 30).getTime();
    const endedMs = new Date(2026, 11, 8, 11, 30, 0).getTime();

    expect(
      getTaskTimeWindowStatus(
        "2026-12-08",
        "10:00",
        "11:00",
        startMs - 15 * 60000,
      ),
    ).toEqual({ status: "upcoming", label: "In 15m" });

    expect(
      getTaskTimeWindowStatus("2026-12-08", "10:00", "11:00", activeMs),
    ).toEqual({ status: "active", label: "14:30 left" });

    expect(
      getTaskTimeWindowStatus("2026-12-08", "10:00", "11:00", endedMs),
    ).toEqual({ status: "ended", label: "Ended" });
  });
});
