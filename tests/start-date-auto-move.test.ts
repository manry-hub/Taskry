import { describe, expect, it } from "vitest";
import {
  addDaysIso,
  formatTaskDateRange,
  getTodayIsoDate,
} from "@/lib/utils/dates";
import {
  applyCreateTask,
  applyMoveTaskToDateAndOrder,
  applyUpdateTask,
} from "@/lib/utils/document-mutations";
import { rollOverOldTasks } from "@/lib/utils/settings-effects";
import {
  createEmptyTaskryDocument,
  taskryDocumentSchema,
} from "@/lib/validations/taskry";
import type { Task } from "@/types/taskry";

const NOW = "2026-12-24T12:00:00.000Z";

function makeLegacyTask(overrides: Partial<Task> & { id: string }): Task {
  return {
    title: overrides.id,
    description: "",
    date: "2026-12-20",
    startTime: null,
    endTime: null,
    priority: "none",
    color: null,
    completed: false,
    listId: null,
    subtasks: [],
    recurringRule: null,
    position: 0,
    createdAt: "2026-12-20T00:00:00.000Z",
    updatedAt: "2026-12-20T00:00:00.000Z",
    ...overrides,
  };
}

describe("Anchored startDate vs board date on auto-move", () => {
  it("preserves startDate (and anchors legacy tasks) during rollOverOldTasks", () => {
    const tasks = [
      makeLegacyTask({
        id: "legacy-range",
        date: "2026-12-20",
        endDate: "2026-12-26",
        autoMoveToToday: true,
      }),
      makeLegacyTask({
        id: "explicit-start",
        date: "2026-12-22",
        startDate: "2026-12-18",
        endDate: "2026-12-23",
        autoMoveToToday: true,
      }),
    ];

    const rolled = rollOverOldTasks(tasks, "2026-12-24", NOW, {
      onlyAutoMoveEnabled: true,
    });

    expect(rolled.changed).toBe(true);

    const legacy = rolled.tasks.find((t) => t.id === "legacy-range");
    expect(legacy?.date).toBe("2026-12-24");
    expect(legacy?.startDate).toBe("2026-12-20");
    expect(formatTaskDateRange(legacy?.startDate ?? legacy?.date ?? null, legacy?.endDate)).toBe(
      "Dec 20 – Dec 26",
    );

    const explicit = rolled.tasks.find((t) => t.id === "explicit-start");
    expect(explicit?.date).toBe("2026-12-23");
    expect(explicit?.startDate).toBe("2026-12-18");
    expect(formatTaskDateRange(explicit?.startDate ?? explicit?.date ?? null, explicit?.endDate)).toBe(
      "Dec 18 – Dec 23",
    );
  });

  it("sets startDate equal to date on applyCreateTask and preserves it when enabling autoMoveToToday", () => {
    const today = getTodayIsoDate();
    const past = addDaysIso(today, -4);
    let doc = createEmptyTaskryDocument(NOW);
    doc = applyCreateTask(doc, { title: "Long task", date: past }, NOW);
    const taskId = doc.tasks[0].id;

    expect(doc.tasks[0].date).toBe(past);
    expect(doc.tasks[0].startDate).toBe(past);

    doc = applyUpdateTask(doc, taskId, { autoMoveToToday: true }, NOW);

    expect(doc.tasks[0].date).toBe(today);
    expect(doc.tasks[0].startDate).toBe(past);
    expect(doc.tasks[0].autoMoveToToday).toBe(true);
    expect(() => taskryDocumentSchema.parse(doc)).not.toThrow();
  });

  it("keeps startDate anchored when adding endDate or editing unrelated fields", () => {
    const today = getTodayIsoDate();
    const past = addDaysIso(today, -3);
    const future = addDaysIso(today, 2);
    let doc = createEmptyTaskryDocument(NOW);
    doc = applyCreateTask(doc, { title: "Sprint item", date: past }, NOW);
    const taskId = doc.tasks[0].id;

    doc = applyUpdateTask(doc, taskId, { endDate: future }, NOW);
    expect(doc.tasks[0].date).toBe(today);
    expect(doc.tasks[0].startDate).toBe(past);
    expect(doc.tasks[0].endDate).toBe(future);

    // Simulating TaskEditorDialog save with unchanged startDate and new priority
    doc = applyUpdateTask(
      doc,
      taskId,
      {
        startDate: past,
        endDate: future,
        autoMoveToToday: true,
        priority: "high",
      },
      NOW,
    );
    expect(doc.tasks[0].date).toBe(today);
    expect(doc.tasks[0].startDate).toBe(past);
    expect(doc.tasks[0].priority).toBe("high");
  });

  it("allows editing startDate to a past date while keeping board date at today when auto-move is on", () => {
    const today = getTodayIsoDate();
    const olderPast = addDaysIso(today, -5);
    const future = addDaysIso(today, 3);
    let doc = createEmptyTaskryDocument(NOW);
    doc = applyCreateTask(doc, { title: "Tracked task", date: today }, NOW);
    const taskId = doc.tasks[0].id;

    doc = applyUpdateTask(
      doc,
      taskId,
      { startDate: olderPast, endDate: future, autoMoveToToday: true },
      NOW,
    );

    expect(doc.tasks[0].startDate).toBe(olderPast);
    expect(doc.tasks[0].date).toBe(today);
    expect(doc.tasks[0].endDate).toBe(future);
  });

  it("keeps startDate anchored on manual drag-and-drop while shifting date and endDate", () => {
    const doc = createEmptyTaskryDocument(NOW);
    doc.tasks = [
      makeLegacyTask({
        id: "drag-task",
        date: "2026-12-23",
        startDate: "2026-12-20",
        endDate: "2026-12-25",
      }),
    ];

    const moved = applyMoveTaskToDateAndOrder(
      doc,
      "drag-task",
      "2026-12-27",
      undefined,
      NOW,
    );

    const task = moved.tasks[0];
    expect(task.startDate).toBe("2026-12-20");
    expect(task.date).toBe("2026-12-27");
    expect(task.endDate).toBe("2026-12-29");
  });
});
