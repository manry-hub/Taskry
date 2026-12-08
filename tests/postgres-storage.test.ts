import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createEmptyTaskryDocument } from "@/lib/validations/taskry";

const queryMock = vi.fn();

vi.mock("pg", () => {
  class MockPool {
    query = queryMock;
  }
  return { Pool: MockPool };
});

describe("PostgreSQL storage BFF (/api/tasks)", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.resetModules();
    queryMock.mockReset();
    const g = globalThis as unknown as {
      taskryPgPool?: unknown;
      taskrySchemaInitialized?: boolean;
    };
    delete g.taskryPgPool;
    delete g.taskrySchemaInitialized;
    process.env.DATABASE_URL = "postgresql://user:pass@localhost:5432/taskry";
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it("GET reads existing taskry_state row and returns version as sha", async () => {
    const doc = createEmptyTaskryDocument("2026-12-08T00:00:00.000Z");
    queryMock
      .mockResolvedValueOnce({ rows: [] }) // CREATE TABLE IF NOT EXISTS
      .mockResolvedValueOnce({ rows: [{ document: doc, version: 3 }] });

    const { GET } = await import("@/app/api/tasks/route");
    const response = await GET();
    const json = (await response.json()) as {
      document: typeof doc;
      sha: string;
    };

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(json.sha).toBe("3");
    expect(json.document.schemaVersion).toBe(1);
  });

  it("GET auto-seeds an empty document when taskry_state has no rows", async () => {
    const seededDoc = createEmptyTaskryDocument("2026-12-08T00:00:00.000Z");
    queryMock
      .mockResolvedValueOnce({ rows: [] }) // CREATE TABLE IF NOT EXISTS
      .mockResolvedValueOnce({ rows: [] }) // SELECT -> empty
      .mockResolvedValueOnce({
        rows: [{ document: seededDoc, version: 1 }],
      }); // INSERT RETURNING

    const { GET } = await import("@/app/api/tasks/route");
    const response = await GET();
    const json = (await response.json()) as { sha: string };

    expect(response.status).toBe(200);
    expect(json.sha).toBe("1");
  });

  it("PUT returns 409 on PostgreSQL version mismatch without silent overwrite", async () => {
    queryMock
      .mockResolvedValueOnce({ rows: [] }) // CREATE TABLE IF NOT EXISTS
      .mockResolvedValueOnce({ rows: [] }); // UPDATE ... WHERE version = $3 -> 0 rows

    const { PUT } = await import("@/app/api/tasks/route");
    const doc = createEmptyTaskryDocument("2026-12-08T00:00:00.000Z");
    const req = new Request("http://localhost/api/tasks", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ document: doc, sha: "1" }),
    });

    const response = await PUT(req);
    expect(response.status).toBe(409);
  });

  it("PUT returns 400 on invalid document payload", async () => {
    const { PUT } = await import("@/app/api/tasks/route");
    const req = new Request("http://localhost/api/tasks", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ document: { schemaVersion: 99 }, sha: "1" }),
    });

    const response = await PUT(req);
    expect(response.status).toBe(400);
  });
});
