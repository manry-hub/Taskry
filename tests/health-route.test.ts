import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const queryMock = vi.fn();

vi.mock("pg", () => {
  class MockPool {
    query = queryMock;
  }
  return { Pool: MockPool };
});

describe("Database health & keep-alive BFF (/api/health)", () => {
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
    delete process.env.KEEPALIVE_SECRET;
    delete process.env.CRON_SECRET;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it("returns 200 with read-only SELECT check when unauthenticated access is allowed", async () => {
    queryMock
      .mockResolvedValueOnce({ rows: [] }) // CREATE TABLE IF NOT EXISTS
      .mockResolvedValueOnce({ rows: [{ version: 2 }] }); // SELECT version

    const { GET } = await import("@/app/api/health/route");
    const response = await GET(new Request("http://localhost:3000/api/health"));
    const json = (await response.json()) as {
      ok: boolean;
      hasState: boolean;
      checkedAt: string;
    };

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(json.ok).toBe(true);
    expect(json.hasState).toBe(true);
    expect(typeof json.checkedAt).toBe("string");
    expect(queryMock).toHaveBeenCalledTimes(2);
    expect(String(queryMock.mock.calls[1]?.[0])).toContain("SELECT version");
  });

  it("enforces KEEPALIVE_SECRET bearer authorization when configured", async () => {
    process.env.KEEPALIVE_SECRET = "super-secret-token";
    queryMock
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] });

    const { GET } = await import("@/app/api/health/route");

    const unauthorized = await GET(
      new Request("http://localhost:3000/api/health"),
    );
    expect(unauthorized.status).toBe(401);
    expect(queryMock).not.toHaveBeenCalled();

    const wrongToken = await GET(
      new Request("http://localhost:3000/api/health", {
        headers: { Authorization: "Bearer wrong-token" },
      }),
    );
    expect(wrongToken.status).toBe(401);
    expect(queryMock).not.toHaveBeenCalled();

    const authorized = await GET(
      new Request("http://localhost:3000/api/health", {
        headers: { Authorization: "Bearer super-secret-token" },
      }),
    );
    const json = (await authorized.json()) as { ok: boolean; hasState: boolean };
    expect(authorized.status).toBe(200);
    expect(json.ok).toBe(true);
    expect(json.hasState).toBe(false);
  });

  it("returns 503 when DATABASE_URL is missing", async () => {
    delete process.env.DATABASE_URL;

    const { GET } = await import("@/app/api/health/route");
    const response = await GET(new Request("http://localhost:3000/api/health"));

    expect(response.status).toBe(503);
  });

  it("returns 502 with safe error message on database failure", async () => {
    queryMock.mockRejectedValueOnce(
      new Error("connection failed for postgresql://user:pass@secret-host:5432/db"),
    );

    const { GET } = await import("@/app/api/health/route");
    const response = await GET(new Request("http://localhost:3000/api/health"));
    const json = (await response.json()) as { error: string };

    expect(response.status).toBe(502);
    expect(json.error).toBe("Database storage error.");
    expect(JSON.stringify(json)).not.toContain("secret-host");
  });
});
