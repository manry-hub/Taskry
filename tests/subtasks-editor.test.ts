import { describe, expect, it } from "vitest";
import {
  reindexSubtasks,
  reorderSubtasksById,
} from "@/components/tasks/task-subtasks-editor";
import {
  applyCreateTask,
  applyUpdateTask,
} from "@/lib/utils/document-mutations";
import { createEmptyTaskryDocument } from "@/lib/validations/taskry";
import type { Subtask } from "@/types/taskry";

const T0 = "2026-12-31T00:00:00.000Z";
const T1 = "2026-12-31T01:00:00.000Z";

function makeSub(
  id: string,
  title: string,
  completed: boolean,
  position: number,
): Subtask {
  return {
    id,
    title,
    completed,
    position,
    createdAt: T0,
    updatedAt: T0,
  };
}

describe("Subtask editing and reordering", () => {
  it("reorders subtasks and reindexes positions sequentially", () => {
    const items = [
      makeSub("a", "First", false, 0),
      makeSub("b", "Second", false, 1),
      makeSub("c", "Third", false, 2),
    ];

    const moved = reorderSubtasksById(items, "c", "a", true, T1);
    expect(moved.map((s) => s.id)).toEqual(["c", "a", "b"]);
    expect(moved.map((s) => s.position)).toEqual([0, 1, 2]);
    expect(moved[0].updatedAt).toBe(T1);
  });

  it("prevents dragging across completion boundary when moveCompletedSubtasksToBottom is true", () => {
    const items = [
      makeSub("open-1", "Open 1", false, 0),
      makeSub("done-1", "Done 1", true, 1),
    ];

    const same = reorderSubtasksById(items, "open-1", "done-1", true, T1);
    expect(same).toBe(items);

    const allowed = reorderSubtasksById(items, "open-1", "done-1", false, T1);
    expect(allowed.map((s) => s.id)).toEqual(["done-1", "open-1"]);
    expect(allowed.map((s) => s.position)).toEqual([0, 1]);
  });

  it("reindexes gaps cleanly after delete", () => {
    const gapped = [
      makeSub("a", "A", false, 2),
      makeSub("b", "B", false, 5),
    ];
    expect(reindexSubtasks(gapped).map((s) => s.position)).toEqual([0, 1]);
  });

  it("logs subtask rename and reorder in task activity log", () => {
    let doc = createEmptyTaskryDocument(T0);
    doc = applyCreateTask(doc, { title: "MANPRO", date: "2026-12-31" }, T0);
    const taskId = doc.tasks[0].id;

    doc = applyUpdateTask(
      doc,
      taskId,
      {
        subtasks: [
          makeSub("s1", "Laporan", false, 0),
          makeSub("s2", "PPT", false, 1),
        ],
      },
      T0,
    );

    doc = applyUpdateTask(
      doc,
      taskId,
      {
        subtasks: [
          makeSub("s2", "Slide Presentasi", false, 0),
          makeSub("s1", "Laporan", false, 1),
        ],
      },
      T1,
    );

    const messages = doc.tasks[0].activityLog?.map((e) => e.message) ?? [];
    expect(messages).toContain('Renamed subtask "PPT" → "Slide Presentasi"');
    expect(messages).toContain("Reordered subtasks");
  });
});
