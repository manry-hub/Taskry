import { describe, expect, it } from "vitest";
import {
  applyCreateTask,
  applyDuplicateTask,
  applyMoveTaskToDateAndOrder,
  applyToggleSubtaskCompleted,
  applyToggleTaskCompleted,
  applyUpdateTask,
} from "@/lib/utils/document-mutations";
import { createNextRecurringTask } from "@/lib/utils/recurrence";
import { rollOverOldTasks } from "@/lib/utils/settings-effects";
import {
  MAX_TASK_ACTIVITY_ENTRIES,
  appendTaskActivity,
  createTaskActivityEntry,
  getDisplayActivityLog,
} from "@/lib/utils/task-activity";
import {
  createEmptyTaskryDocument,
  taskryDocumentSchema,
} from "@/lib/validations/taskry";

const BASE_TIME = "2026-12-24T10:00:00.000Z";
const LATER_TIME = "2026-12-24T10:05:00.000Z";

describe("task activity log", () => {
  it("caps entries at MAX_TASK_ACTIVITY_ENTRIES keeping newest first", () => {
    const existing = Array.from({ length: MAX_TASK_ACTIVITY_ENTRIES }, (_, i) =>
      createTaskActivityEntry("updated", `Old ${i}`, BASE_TIME, () => `old-${i}`),
    );
    const added = [
      createTaskActivityEntry("completed", "Newest", LATER_TIME, () => "new-1"),
    ];

    const result = appendTaskActivity(existing, added);

    expect(result).toHaveLength(MAX_TASK_ACTIVITY_ENTRIES);
    expect(result[0].id).toBe("new-1");
    expect(result[result.length - 1].id).toBe(`old-${MAX_TASK_ACTIVITY_ENTRIES - 2}`);
  });

  it("logs creation, updates, subtask changes, completion, and move actions", () => {
    let doc = createEmptyTaskryDocument(BASE_TIME);
    doc = applyCreateTask(
      doc,
      { title: "Write report", date: "2026-12-24", priority: "low" },
      BASE_TIME,
    );
    const taskId = doc.tasks[0].id;

    expect(doc.tasks[0].activityLog).toHaveLength(1);
    expect(doc.tasks[0].activityLog?.[0]).toMatchObject({
      action: "created",
      message: "Task created",
      at: BASE_TIME,
    });

    doc = applyUpdateTask(
      doc,
      taskId,
      {
        title: "Write final report",
        priority: "high",
        description: "Include summary metrics",
        link: "https://example.com",
        subtasks: [
          {
            id: "sub-1",
            title: "Draft outline",
            completed: false,
            position: 0,
            createdAt: LATER_TIME,
            updatedAt: LATER_TIME,
          },
        ],
      },
      LATER_TIME,
    );

    const afterUpdateMessages = doc.tasks[0].activityLog?.map((e) => e.message) ?? [];
    expect(afterUpdateMessages).toContain('Renamed task to "Write final report"');
    expect(afterUpdateMessages).toContain("Changed priority: Low → High");
    expect(afterUpdateMessages).toContain("Updated notes");
    expect(afterUpdateMessages).toContain("Added link");
    expect(afterUpdateMessages).toContain('Added subtask "Draft outline"');

    doc = applyToggleSubtaskCompleted(doc, taskId, "sub-1", LATER_TIME);
    expect(doc.tasks[0].activityLog?.[0]).toMatchObject({
      action: "subtask_completed",
      message: 'Completed subtask "Draft outline"',
    });

    doc = applyToggleSubtaskCompleted(doc, taskId, "sub-1", LATER_TIME);
    expect(doc.tasks[0].activityLog?.[0]).toMatchObject({
      action: "subtask_reopened",
      message: 'Reopened subtask "Draft outline"',
    });

    doc = applyMoveTaskToDateAndOrder(doc, taskId, "2026-12-25", 0, LATER_TIME);
    expect(doc.tasks[0].activityLog?.[0]).toMatchObject({
      action: "moved",
      message: "Moved date: Dec 24 → Dec 25",
    });

    const logCountBeforeReorder = doc.tasks[0].activityLog?.length ?? 0;
    doc = applyMoveTaskToDateAndOrder(doc, taskId, "2026-12-25", 0, LATER_TIME);
    expect(doc.tasks[0].activityLog).toHaveLength(logCountBeforeReorder);

    doc = applyToggleTaskCompleted(doc, taskId, LATER_TIME);
    expect(doc.tasks[0].activityLog?.[0]).toMatchObject({
      action: "completed",
      message: "Marked task as completed",
    });

    doc = applyToggleTaskCompleted(doc, taskId, LATER_TIME);
    expect(doc.tasks[0].activityLog?.[0]).toMatchObject({
      action: "reopened",
      message: "Reopened task",
    });

    expect(() => taskryDocumentSchema.parse(doc)).not.toThrow();
  });

  it("starts fresh logs for duplicated and next recurring tasks", () => {
    let doc = createEmptyTaskryDocument(BASE_TIME);
    doc = applyCreateTask(
      doc,
      { title: "Daily standup", date: "2026-12-24" },
      BASE_TIME,
    );
    const originalId = doc.tasks[0].id;
    doc = applyUpdateTask(
      doc,
      originalId,
      { recurringRule: { frequency: "daily", interval: 1, endDate: null } },
      LATER_TIME,
    );

    expect(doc.tasks[1].activityLog).toHaveLength(1);
    expect(doc.tasks[1].activityLog?.[0]).toMatchObject({
      action: "created",
      message: "Created from recurring schedule",
    });

    const duplicatedDoc = applyDuplicateTask(doc, originalId, LATER_TIME);
    const duplicated = duplicatedDoc.tasks[duplicatedDoc.tasks.length - 1];
    expect(duplicated.activityLog).toHaveLength(1);
    expect(duplicated.activityLog?.[0].message).toContain("Duplicated from");

    let seq = 0;
    const nextRecurring = createNextRecurringTask(
      { ...doc.tasks[0], completed: true },
      [doc.tasks[0]],
      () => `rec-${++seq}`,
      LATER_TIME,
    );
    expect(nextRecurring?.activityLog).toHaveLength(1);
    expect(nextRecurring?.activityLog?.[0]).toMatchObject({
      action: "created",
      message: "Created from recurring schedule",
    });
  });

  it("logs auto-move rollover events", () => {
    const doc = applyCreateTask(
      createEmptyTaskryDocument(BASE_TIME),
      { title: "Old task", date: "2026-12-20" },
      BASE_TIME,
    );
    const rolled = rollOverOldTasks(
      [{ ...doc.tasks[0], autoMoveToToday: true }],
      "2026-12-24",
      LATER_TIME,
      { onlyAutoMoveEnabled: true },
    );

    expect(rolled.changed).toBe(true);
    expect(rolled.tasks[0].activityLog?.[0]).toMatchObject({
      action: "auto_moved",
      message: "Auto-moved: Dec 20 → Dec 24",
    });
  });

  it("provides derived fallback entries for legacy tasks without activityLog", () => {
    const legacyFallback = getDisplayActivityLog({
      id: "legacy-1",
      createdAt: BASE_TIME,
      updatedAt: LATER_TIME,
    });

    expect(legacyFallback).toHaveLength(2);
    expect(legacyFallback[0]).toMatchObject({
      action: "updated",
      message: "Last updated",
      at: LATER_TIME,
    });
    expect(legacyFallback[1]).toMatchObject({
      action: "created",
      message: "Task created",
      at: BASE_TIME,
    });
  });
});
