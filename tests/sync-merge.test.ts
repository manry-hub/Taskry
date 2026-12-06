import { describe, expect, it } from "vitest";
import {
  haveDocumentsEqualContent,
  reconcileDocuments,
} from "@/lib/sync/merge";
import { createEmptyTaskryDocument } from "@/lib/validations/taskry";
import type { Task } from "@/types/taskry";

function makeTask(id: string, title: string, updatedAt: string): Task {
  return {
    id,
    title,
    description: "",
    date: "2026-12-07",
    startTime: null,
    endTime: null,
    priority: "none",
    color: null,
    completed: false,
    listId: null,
    subtasks: [],
    recurringRule: null,
    position: 0,
    createdAt: "2026-12-06T10:00:00.000Z",
    updatedAt,
  };
}

describe("Sync merge & no-op detection", () => {
  it("ignores metadata.updatedAt when checking for substantive changes", () => {
    const a = createEmptyTaskryDocument("2026-12-06T10:00:00.000Z");
    const b = createEmptyTaskryDocument("2026-12-06T10:05:00.000Z");

    expect(haveDocumentsEqualContent(a, b)).toBe(true);
  });

  it("auto-merges non-conflicting tasks added on different devices", () => {
    const localDoc = createEmptyTaskryDocument("2026-12-06T10:00:00.000Z");
    localDoc.tasks.push(makeTask("t-local", "Local Task", "2026-12-06T10:01:00.000Z"));

    const remoteDoc = createEmptyTaskryDocument("2026-12-06T10:00:00.000Z");
    remoteDoc.tasks.push(makeTask("t-remote", "Remote Task", "2026-12-06T10:02:00.000Z"));

    const result = reconcileDocuments(localDoc, remoteDoc);
    expect(result.hasCollisions).toBe(false);
    expect(result.conflictingTaskIds).toEqual([]);
    expect(result.mergedDocument.tasks.map((t) => t.id)).toEqual([
      "t-local",
      "t-remote",
    ]);
  });

  it("flags same-task collisions for user resolution instead of silent overwrite", () => {
    const localDoc = createEmptyTaskryDocument("2026-12-06T10:00:00.000Z");
    localDoc.tasks.push(makeTask("t-1", "Edited Locally", "2026-12-06T10:01:00.000Z"));

    const remoteDoc = createEmptyTaskryDocument("2026-12-06T10:00:00.000Z");
    remoteDoc.tasks.push(makeTask("t-1", "Edited Remotely", "2026-12-06T10:02:00.000Z"));

    const result = reconcileDocuments(localDoc, remoteDoc);
    expect(result.hasCollisions).toBe(true);
    expect(result.conflictingTaskIds).toEqual(["t-1"]);
  });
});
