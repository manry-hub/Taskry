import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET, PUT } from "@/app/api/tasks/route";
import { createEmptyTaskryDocument } from "@/lib/validations/taskry";

describe("GitHub storage BFF (/api/tasks)", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.GITHUB_TOKEN = "test-secret-token";
    process.env.GITHUB_OWNER = "test-owner";
    process.env.GITHUB_REPO = "taskry-data";
    process.env.GITHUB_BRANCH = "main";
    process.env.GITHUB_DATA_FILE = "data/tasks.json";
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it("GET reads and decodes the document and SHA from GitHub", async () => {
    const doc = createEmptyTaskryDocument("2026-12-06T00:00:00.000Z");
    const encoded = Buffer.from(JSON.stringify(doc), "utf-8").toString("base64");

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ content: encoded, sha: "sha-001" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );

    const response = await GET();
    const json = (await response.json()) as {
      document: typeof doc;
      sha: string;
    };

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(json.sha).toBe("sha-001");
    expect(json.document.schemaVersion).toBe(1);
  });

  it("GET auto-seeds an empty document when GitHub returns 404", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ content: { sha: "seeded-sha-001" } }),
          { status: 201, headers: { "Content-Type": "application/json" } },
        ),
      );

    vi.stubGlobal("fetch", fetchMock);

    const response = await GET();
    const json = (await response.json()) as { sha: string };

    expect(response.status).toBe(200);
    expect(json.sha).toBe("seeded-sha-001");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("PUT returns 409 on GitHub SHA conflict without silent overwrite", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 409 })),
    );

    const doc = createEmptyTaskryDocument("2026-12-06T00:00:00.000Z");
    const req = new Request("http://localhost/api/tasks", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ document: doc, sha: "stale-sha" }),
    });

    const response = await PUT(req);
    expect(response.status).toBe(409);
  });

  it("PUT returns 400 on invalid document payload", async () => {
    const req = new Request("http://localhost/api/tasks", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ document: { schemaVersion: 99 }, sha: "abc" }),
    });

    const response = await PUT(req);
    expect(response.status).toBe(400);
  });
});
