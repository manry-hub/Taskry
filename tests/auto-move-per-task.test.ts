import { describe, expect, it } from "vitest";
import { getTodayIsoDate, addDaysIso } from "@/lib/utils/dates";
import {
  applyUpdateSettings,
  applyUpdateTask,
} from "@/lib/utils/document-mutations";
import { rollOverOldTasks } from "@/lib/utils/settings-effects";
import {
  createEmptyTaskryDocument,
  taskryDocumentSchema,
} from "@/lib/validations/taskry";
import type { Task } from "@/types/taskry";

function makeTask(overrides: Partial<Task> & { id: string }): Task {
  return {
    title: overrides.id,
    description: "",
    date: "2026-12-01",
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

describe("Per-task autoMoveToToday behavior", () => {
  it("defaults autoMoveToToday to false for legacy tasks without the field", () => {
    const doc = createEmptyTaskryDocument();
    doc.tasks = [makeTask({ id: "legacy" })];
    const parsed = taskryDocumentSchema.parse(doc);
    expect(parsed.tasks[0]?.autoMoveToToday).toBe(false);
  });

  it("moves only uncompleted past tasks with autoMoveToToday enabled when opted in", () => {
    const tasks = [
      makeTask({ id: "opt-in-open", date: "2026-12-04", autoMoveToToday: true }),
      makeTask({ id: "opt-out-open", date: "2026-12-04", autoMoveToToday: false }),
      makeTask({ id: "opt-in-done", date: "2026-12-04", completed: true, autoMoveToToday: true }),
      makeTask({ id: "opt-in-future", date: "2026-12-10", autoMoveToToday: true }),
    ];

    const result = rollOverOldTasks(
      tasks,
      "2026-12-06",
      "2026-12-06T10:00:00.000Z",
      { onlyAutoMoveEnabled: true },
    );

    expect(result.changed).toBe(true);
    expect(result.tasks.find((t) => t.id === "opt-in-open")?.date).toBe("2026-12-06");
    expect(result.tasks.find((t) => t.id === "opt-out-open")?.date).toBe("2026-12-04");
    expect(result.tasks.find((t) => t.id === "opt-in-done")?.date).toBe("2026-12-04");
    expect(result.tasks.find((t) => t.id === "opt-in-future")?.date).toBe("2026-12-10");
  });

  it("moves a past incomplete task to today immediately when autoMoveToToday is turned on", () => {
    const today = getTodayIsoDate();
    const past = addDaysIso(today, -3);
    const doc = createEmptyTaskryDocument();
    doc.tasks = [
      makeTask({ id: "t1", date: past, autoMoveToToday: false }),
      makeTask({ id: "t2", date: past, autoMoveToToday: false }),
    ];

    const updated = applyUpdateTask(
      doc,
      "t1",
      { autoMoveToToday: true },
      "2026-12-23T00:00:00.000Z",
    );

    expect(updated.tasks.find((t) => t.id === "t1")?.date).toBe(today);
    expect(updated.tasks.find((t) => t.id === "t1")?.autoMoveToToday).toBe(true);
    expect(updated.tasks.find((t) => t.id === "t2")?.date).toBe(past);
  });

  it("keeps date untouched if cleared to null when saving", () => {
    const doc = createEmptyTaskryDocument();
    doc.tasks = [makeTask({ id: "t1", date: "2026-12-01", autoMoveToToday: false })];

    const updated = applyUpdateTask(
      doc,
      "t1",
      { date: null, autoMoveToToday: true },
      "2026-12-23T00:00:00.000Z",
    );

    expect(updated.tasks.find((t) => t.id === "t1")?.date).toBeNull();
  });

  it("does not move non-opted-in past tasks when legacy autoMoveOldTasks setting is toggled", () => {
    const today = getTodayIsoDate();
    const past = addDaysIso(today, -2);
    const doc = createEmptyTaskryDocument();
    doc.tasks = [
      makeTask({ id: "opt-in", date: past, autoMoveToToday: true }),
      makeTask({ id: "opt-out", date: past, autoMoveToToday: false }),
    ];

    const updated = applyUpdateSettings(
      doc,
      { autoMoveOldTasks: true },
      "2026-12-23T00:00:00.000Z",
    );

    expect(updated.tasks.find((t) => t.id === "opt-in")?.date).toBe(today);
    expect(updated.tasks.find((t) => t.id === "opt-out")?.date).toBe(past);
  });
});
