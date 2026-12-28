import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/liveblocks-auth/route";
import {
  MAX_BROADCAST_FILE_BYTES,
  buildCanvasRoomId,
  collectNewBroadcastableFiles,
  isRemoteRoomEvent,
  isValidCanvasRoomId,
  pickCursorColor,
} from "@/lib/canvas/liveblocks-sync";

describe("liveblocks canvas sync helpers", () => {
  it("builds and validates canvas room IDs strictly", () => {
    expect(buildCanvasRoomId("abc-123_def")).toBe("canvas:abc-123_def");
    expect(isValidCanvasRoomId("canvas:abc-123_def")).toBe(true);
    expect(isValidCanvasRoomId("canvas:550e8400-e29b-41d4-a716-446655440000")).toBe(
      true,
    );

    // Reject wildcards, traversal, missing prefix, empty IDs, and non-strings
    expect(isValidCanvasRoomId("canvas:*")).toBe(false);
    expect(isValidCanvasRoomId("canvas:")).toBe(false);
    expect(isValidCanvasRoomId("notes:abc")).toBe(false);
    expect(isValidCanvasRoomId("canvas:../other")).toBe(false);
    expect(isValidCanvasRoomId("canvas:abc def")).toBe(false);
    expect(isValidCanvasRoomId(null)).toBe(false);
    expect(isValidCanvasRoomId(`canvas:${"a".repeat(151)}`)).toBe(false);
  });

  it("picks deterministic cursor colors from the palette", () => {
    const colorA = pickCursorColor("device-a");
    expect(pickCursorColor("device-a")).toBe(colorA);
    expect(colorA.startsWith("#")).toBe(true);
  });

  it("filters out self-originated and malformed room events", () => {
    expect(
      isRemoteRoomEvent(
        { type: "SCENE_DELTA", clientId: "self", elements: [] },
        "self",
      ),
    ).toBe(false);

    expect(
      isRemoteRoomEvent(
        { type: "SCENE_DELTA", clientId: "peer", elements: [] },
        "self",
      ),
    ).toBe(true);

    expect(
      isRemoteRoomEvent(
        { type: "FILE_ADD", clientId: "peer", fileId: "f1", file: {} },
        "self",
      ),
    ).toBe(true);

    expect(
      isRemoteRoomEvent(
        { type: "SCENE_SAVED", clientId: "peer", updatedAt: "2026-12-28T00:00:00.000Z" },
        "self",
      ),
    ).toBe(true);

    expect(isRemoteRoomEvent({ type: "UNKNOWN", clientId: "peer" }, "self")).toBe(
      false,
    );
    expect(isRemoteRoomEvent(null, "self")).toBe(false);
  });

  it("collects only new broadcastable files under the size guard", () => {
    const seen = new Set<string>(["old-file"]);
    const files = {
      "old-file": { id: "old-file", dataURL: "data:image/png;base64,aaa" },
      "small-file": { id: "small-file", dataURL: "data:image/png;base64,bbb" },
      "huge-file": {
        id: "huge-file",
        dataURL: `data:image/png;base64,${"x".repeat(MAX_BROADCAST_FILE_BYTES + 10)}`,
      },
    };

    const collected = collectNewBroadcastableFiles(files, seen);
    expect(collected.map((entry) => entry.fileId)).toEqual(["small-file"]);
    expect(seen.has("small-file")).toBe(true);
    expect(seen.has("huge-file")).toBe(true);
    expect(collectNewBroadcastableFiles(files, seen)).toEqual([]);
  });
});

describe("POST /api/liveblocks-auth", () => {
  const originalPassword = process.env.TASKRY_APP_PASSWORD;
  const originalSecret = process.env.LIVEBLOCKS_SECRET_KEY;

  beforeEach(() => {
    vi.restoreAllMocks();
    delete process.env.TASKRY_APP_PASSWORD;
    delete process.env.LIVEBLOCKS_SECRET_KEY;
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

  it("rejects cross-origin requests with 403", async () => {
    const req = new Request("http://localhost:3000/api/liveblocks-auth", {
      method: "POST",
      headers: {
        Origin: "https://evil.example",
        Host: "localhost:3000",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ room: "canvas:abc" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(403);
  });

  it("rejects unauthenticated requests with 401 when auth is enabled", async () => {
    process.env.TASKRY_APP_PASSWORD = "test-password";
    process.env.LIVEBLOCKS_SECRET_KEY = "sk_dev_dummy";

    const req = new Request("http://localhost:3000/api/liveblocks-auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ room: "canvas:abc" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("returns 503 when LIVEBLOCKS_SECRET_KEY is not configured", async () => {
    const req = new Request("http://localhost:3000/api/liveblocks-auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ room: "canvas:abc" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(503);
  });

  it("returns 400 for invalid room identifiers", async () => {
    process.env.LIVEBLOCKS_SECRET_KEY = "sk_dev_dummy";

    const req = new Request("http://localhost:3000/api/liveblocks-auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ room: "canvas:*" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
