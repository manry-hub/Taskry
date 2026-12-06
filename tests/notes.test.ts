import { describe, expect, it } from "vitest";
import {
  haveDocumentsEqualContent,
  reconcileDocuments,
} from "@/lib/sync/merge";
import {
  createEmptyTaskryDocument,
  taskryDocumentSchema,
} from "@/lib/validations/taskry";
import type { Note } from "@/types/taskry";

function makeNote(id: string, title: string, updatedAt: string): Note {
  return {
    id,
    title,
    content: "# Heading\n\nBody text",
    pinned: false,
    color: null,
    createdAt: "2026-12-06T10:00:00.000Z",
    updatedAt,
  };
}

describe("Notes schema & sync merge", () => {
  it("hydrates legacy documents without notes field to empty array", () => {
    const legacyDoc = {
      schemaVersion: 1,
      metadata: {
        createdAt: "2026-12-06T00:00:00.000Z",
        updatedAt: "2026-12-06T00:00:00.000Z",
      },
      settings: { theme: "system", weekStartsOn: 1, timeFormat: "24h" },
      lists: [],
      tasks: [],
    };

    const parsed = taskryDocumentSchema.parse(legacyDoc);
    expect(parsed.notes).toEqual([]);
  });

  it("detects note edits in haveDocumentsEqualContent", () => {
    const a = createEmptyTaskryDocument("2026-12-06T10:00:00.000Z");
    const b = createEmptyTaskryDocument("2026-12-06T10:00:00.000Z");
    b.notes.push(makeNote("n-1", "Idea", "2026-12-06T10:01:00.000Z"));

    expect(haveDocumentsEqualContent(a, b)).toBe(false);
  });

  it("auto-merges non-conflicting notes and flags colliding notes", () => {
    const localDoc = createEmptyTaskryDocument("2026-12-06T10:00:00.000Z");
    localDoc.notes.push(makeNote("n-local", "Local Note", "2026-12-06T10:01:00.000Z"));
    localDoc.notes.push(makeNote("n-shared", "Local Edit", "2026-12-06T10:02:00.000Z"));

    const remoteDoc = createEmptyTaskryDocument("2026-12-06T10:00:00.000Z");
    remoteDoc.notes.push(makeNote("n-remote", "Remote Note", "2026-12-06T10:01:00.000Z"));
    remoteDoc.notes.push(makeNote("n-shared", "Remote Edit", "2026-12-06T10:03:00.000Z"));

    const result = reconcileDocuments(localDoc, remoteDoc);
    expect(result.hasCollisions).toBe(true);
    expect(result.conflictingNoteIds).toEqual(["n-shared"]);
    expect(result.mergedDocument.notes.map((n) => n.id)).toEqual([
      "n-local",
      "n-shared",
      "n-remote",
    ]);
  });
});
