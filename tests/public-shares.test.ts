import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DELETE as deleteShareByIdRoute } from "@/app/api/shares/[id]/route";
import { GET as getSharesRoute, PUT as putSharesRoute } from "@/app/api/shares/route";
import { GET as getPublicShareRoute, PUT as putPublicShareRoute } from "@/app/api/share/[token]/route";
import * as sharesDb from "@/lib/db/shares";
import {
  publicUpdateNoteSchema,
  shareTokenSchema,
  upsertShareSchema,
} from "@/lib/validations/share";

const VALID_TOKEN = "AbCdEfGhIjKlMnOpQrStUvWxYz012345";

describe("public share token & payload validation", () => {
  it("generates high-entropy URL-safe share tokens", () => {
    const tokenA = sharesDb.generateShareToken();
    const tokenB = sharesDb.generateShareToken();
    expect(tokenA).not.toBe(tokenB);
    expect(shareTokenSchema.safeParse(tokenA).success).toBe(true);
    expect(shareTokenSchema.safeParse(tokenB).success).toBe(true);
  });

  it("rejects short or malformed tokens", () => {
    expect(shareTokenSchema.safeParse("short").success).toBe(false);
    expect(shareTokenSchema.safeParse("../etc/passwd12345678901234").success).toBe(false);
    expect(shareTokenSchema.safeParse("a".repeat(97)).success).toBe(false);
    expect(shareTokenSchema.safeParse("invalid space token 12345678").success).toBe(false);
  });

  it("validates upsertShareSchema and publicUpdateNoteSchema", () => {
    expect(
      upsertShareSchema.safeParse({
        resourceType: "canvas",
        resourceId: "canvas-1",
        access: "edit",
      }).success,
    ).toBe(true);
    expect(
      upsertShareSchema.safeParse({
        resourceType: "task",
        resourceId: "task-1",
        access: "view",
      }).success,
    ).toBe(false);

    expect(publicUpdateNoteSchema.safeParse({}).success).toBe(false);
    expect(publicUpdateNoteSchema.safeParse({ title: "Hello" }).success).toBe(true);
    expect(publicUpdateNoteSchema.safeParse({ content: "# Body" }).success).toBe(true);
  });
});

describe("owner /api/shares* authorization guards", () => {
  const originalPassword = process.env.TASKRY_APP_PASSWORD;

  beforeEach(() => {
    vi.restoreAllMocks();
    process.env.TASKRY_APP_PASSWORD = "test-password";
  });

  afterEach(() => {
    if (originalPassword === undefined) {
      delete process.env.TASKRY_APP_PASSWORD;
    } else {
      process.env.TASKRY_APP_PASSWORD = originalPassword;
    }
  });

  it("returns 401 when unauthenticated on GET/PUT /api/shares and DELETE /api/shares/[id]", async () => {
    const getRes = await getSharesRoute(new Request("http://localhost:3000/api/shares"));
    expect(getRes.status).toBe(401);

    const putRes = await putSharesRoute(
      new Request("http://localhost:3000/api/shares", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resourceType: "canvas",
          resourceId: "c1",
          access: "view",
        }),
      }),
    );
    expect(putRes.status).toBe(401);

    const delRes = await deleteShareByIdRoute(
      new Request("http://localhost:3000/api/shares/s1", { method: "DELETE" }),
      { params: Promise.resolve({ id: "s1" }) },
    );
    expect(delRes.status).toBe(401);
  });

  it("returns 403 on cross-origin mutation to /api/shares", async () => {
    const putRes = await putSharesRoute(
      new Request("http://localhost:3000/api/shares", {
        method: "PUT",
        headers: {
          Origin: "https://evil.example",
          Host: "localhost:3000",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resourceType: "canvas",
          resourceId: "c1",
          access: "edit",
        }),
      }),
    );
    expect(putRes.status).toBe(403);
  });
});

describe("public /api/share/[token] permission guards", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("returns 404 for malformed share tokens on GET and PUT", async () => {
    const getRes = await getPublicShareRoute(
      new Request("http://localhost:3000/api/share/bad"),
      { params: Promise.resolve({ token: "bad" }) },
    );
    expect(getRes.status).toBe(404);

    const putRes = await putPublicShareRoute(
      new Request("http://localhost:3000/api/share/bad", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "x" }),
      }),
      { params: Promise.resolve({ token: "bad" }) },
    );
    expect(putRes.status).toBe(404);
  });

  it("returns 403 on cross-origin PUT to /api/share/[token]", async () => {
    const putRes = await putPublicShareRoute(
      new Request(`http://localhost:3000/api/share/${VALID_TOKEN}`, {
        method: "PUT",
        headers: {
          Origin: "https://evil.example",
          Host: "localhost:3000",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title: "hacked" }),
      }),
      { params: Promise.resolve({ token: VALID_TOKEN }) },
    );
    expect(putRes.status).toBe(403);
  });

  it("returns 403 when trying to PUT to a view-only share link", async () => {
    vi.spyOn(sharesDb, "getShareByToken").mockResolvedValue({
      id: "share-1",
      token: VALID_TOKEN,
      resourceType: "note",
      resourceId: "note-1",
      access: "view",
      createdAt: "2026-12-28T00:00:00.000Z",
      updatedAt: "2026-12-28T00:00:00.000Z",
    });

    const putRes = await putPublicShareRoute(
      new Request(`http://localhost:3000/api/share/${VALID_TOKEN}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "overwrite attempt" }),
      }),
      { params: Promise.resolve({ token: VALID_TOKEN }) },
    );
    expect(putRes.status).toBe(403);
  });
});

describe("POST /api/liveblocks-auth with public shareToken", () => {
  const originalPassword = process.env.TASKRY_APP_PASSWORD;
  const originalSecret = process.env.LIVEBLOCKS_SECRET_KEY;

  beforeEach(() => {
    vi.restoreAllMocks();
    process.env.TASKRY_APP_PASSWORD = "test-password";
    process.env.LIVEBLOCKS_SECRET_KEY = "sk_dev_dummy";
  });

  afterEach(() => {
    if (originalPassword === undefined) {
      delete process.env.TASKRY_APP_PASSWORD;
    } else {
      process.env.TASKRY_APP_PASSWORD = originalPassword;
    }
    if (originalSecret === undefined) {
      delete process.env.LIVEBLOCKS_SECRET_KEY;
    } else {
      process.env.LIVEBLOCKS_SECRET_KEY = originalSecret;
    }
  });

  it("rejects mismatched room ID for a valid canvas shareToken with 403", async () => {
    vi.spyOn(sharesDb, "getShareByToken").mockResolvedValue({
      id: "share-1",
      token: VALID_TOKEN,
      resourceType: "canvas",
      resourceId: "canvas-allowed",
      access: "view",
      createdAt: "2026-12-28T00:00:00.000Z",
      updatedAt: "2026-12-28T00:00:00.000Z",
    });

    const { POST } = await import("@/app/api/liveblocks-auth/route");
    const req = new Request("http://localhost:3000/api/liveblocks-auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        room: "canvas:canvas-other",
        shareToken: VALID_TOKEN,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(403);
  });
});
