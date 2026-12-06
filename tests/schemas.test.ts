import { describe, expect, it } from "vitest";
import {
  createEmptyTaskryDocument,
  putTasksRequestSchema,
  taskryDocumentSchema,
} from "@/lib/validations/taskry";

describe("Taskry Zod schemas", () => {
  it("creates and validates an empty schemaVersion 1 document", () => {
    const doc = createEmptyTaskryDocument("2026-12-06T00:00:00.000Z");
    const parsed = taskryDocumentSchema.parse(doc);

    expect(parsed.schemaVersion).toBe(1);
    expect(parsed.settings.weekStartsOn).toBe("monday");
    expect(parsed.lists).toEqual([]);
    expect(parsed.tasks).toEqual([]);
  });

  it("rejects unsupported schemaVersion values", () => {
    const invalid = {
      ...createEmptyTaskryDocument("2026-12-06T00:00:00.000Z"),
      schemaVersion: 2,
    };

    expect(() => taskryDocumentSchema.parse(invalid)).toThrow();
  });

  it("validates PUT request payload with document and sha", () => {
    const doc = createEmptyTaskryDocument("2026-12-06T00:00:00.000Z");
    const parsed = putTasksRequestSchema.parse({
      document: doc,
      sha: "abc123sha",
    });

    expect(parsed.sha).toBe("abc123sha");
  });
});
