import { describe, expect, it } from "vitest";
import {
  diffDaysIso,
  formatTaskDateRange,
  isTaskOnDate,
} from "@/lib/utils/dates";
import { applyMoveTaskToDateAndOrder } from "@/lib/utils/document-mutations";
import {
  createEmptyTaskryDocument,
  taskryDocumentSchema,
} from "@/lib/validations/taskry";
import type { Task } from "@/types/taskry";

function makeTask(overrides: Partial<Task> & { id: string }): Task {
  return {
    title: overrides.id,
    description: "",
    date: "2026-12-23",
    startTime: null,
    endTime: null,
    priority: "none",
    color: null,
    completed: false,
    listId: null,
    subtasks: [],
    recurringRule: null,
    position: 0,
    createdAt: "2026-12-23T00:00:00.000Z",
    updatedAt: "2026-12-23T00:00:00.000Z",
    ...overrides,
  };
}

describe("Task start date and end date range support", () => {
  it("defaults endDate to null for legacy tasks", () => {
    const doc = createEmptyTaskryDocument();
    doc.tasks = [makeTask({ id: "legacy" })];
    const parsed = taskryDocumentSchema.parse(doc);
    expect(parsed.tasks[0]?.endDate).toBeNull();
  });

  it("matches single-day and multi-day spans with isTaskOnDate", () => {
    const single = makeTask({ id: "s", date: "2026-12-23", endDate: null });
    expect(isTaskOnDate(single, "2026-12-23")).toBe(true);
    expect(isTaskOnDate(single, "2026-12-24")).toBe(false);

    const multi = makeTask({ id: "m", date: "2026-12-23", endDate: "2026-12-25" });
    expect(isTaskOnDate(multi, "2026-12-22")).toBe(false);
    expect(isTaskOnDate(multi, "2026-12-23")).toBe(true);
    expect(isTaskOnDate(multi, "2026-12-24")).toBe(true);
    expect(isTaskOnDate(multi, "2026-12-25")).toBe(true);
    expect(isTaskOnDate(multi, "2026-12-26")).toBe(false);
  });

  it("formats compact range labels only for multi-day tasks", () => {
    expect(formatTaskDateRange("2026-12-23", null)).toBeNull();
    expect(formatTaskDateRange("2026-12-23", "2026-12-23")).toBeNull();
    expect(formatTaskDateRange("2026-12-23", "2026-12-25")).toBe("Dec 23 – Dec 25");
  });

  it("shifts endDate proportionally when moving a multi-day task", () => {
    expect(diffDaysIso("2026-12-23", "2026-12-27")).toBe(4);
    const doc = createEmptyTaskryDocument();
    doc.tasks = [makeTask({ id: "m", date: "2026-12-23", endDate: "2026-12-25" })];

    const moved = applyMoveTaskToDateAndOrder(
      doc,
      "m",
      "2026-12-27",
      undefined,
      "2026-12-23T01:00:00.000Z",
    );

    const task = moved.tasks.find((t) => t.id === "m");
    expect(task?.date).toBe("2026-12-27");
    expect(task?.endDate).toBe("2026-12-29");
  });
});
