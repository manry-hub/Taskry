import { afterEach, describe, expect, it, vi } from "vitest";
import { GET as getCron, POST as postCron } from "@/app/api/cron/notifications/route";
import {
  GET as getPushConfig,
  POST as postPushSubscribe,
} from "@/app/api/push/subscribe/route";
import {
  evaluateDailyDigestNotification,
  isValidTimeZone,
  toTimeZoneWallClockDate,
} from "@/lib/utils/notifications";
import { pushSubscriptionPayloadSchema } from "@/lib/validations/push";
import type { Task } from "@/types/taskry";

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
  vi.restoreAllMocks();
});

describe("Web Push validation, timezone conversion, and routes", () => {
  it("validates HTTPS push subscription endpoints and normalizes timezone", () => {
    const valid = pushSubscriptionPayloadSchema.parse({
      endpoint: "https://fcm.googleapis.com/fcm/send/abc123",
      keys: {
        p256dh: "BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U",
        auth: "tBHItJI5svbpez7KI4CCXg",
      },
      timezone: "Asia/Jakarta",
    });

    expect(valid.timezone).toBe("Asia/Jakarta");

    const invalidTz = pushSubscriptionPayloadSchema.parse({
      endpoint: "https://fcm.googleapis.com/fcm/send/abc123",
      keys: {
        p256dh: "BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U",
        auth: "tBHItJI5svbpez7KI4CCXg",
      },
      timezone: "Not/A_Timezone",
    });

    expect(invalidTz.timezone).toBe("UTC");

    expect(() =>
      pushSubscriptionPayloadSchema.parse({
        endpoint: "http://insecure.example.com/push",
        keys: {
          p256dh: "BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U",
          auth: "tBHItJI5svbpez7KI4CCXg",
        },
      }),
    ).toThrow();
  });

  it("converts UTC instant to subscription timezone wall-clock for 07:00 daily digest", () => {
    expect(isValidTimeZone("Asia/Jakarta")).toBe(true);
    expect(isValidTimeZone("Invalid/Zone")).toBe(false);

    // 2026-12-31 00:00 UTC === 2026-12-31 07:00 Asia/Jakarta (UTC+7)
    const utcMidnight = new Date("2026-12-31T00:00:00.000Z");
    const jakartaNow = toTimeZoneWallClockDate(utcMidnight, "Asia/Jakarta");
    expect(jakartaNow.getHours()).toBe(7);
    expect(jakartaNow.getMinutes()).toBe(0);

    const tasks: Task[] = [
      {
        id: "t1",
        title: "Morning briefing",
        description: "",
        date: "2026-12-31",
        startTime: null,
        endTime: null,
        priority: "none",
        color: null,
        completed: false,
        listId: null,
        subtasks: [],
        recurringRule: null,
        position: 0,
        createdAt: "2026-12-30T00:00:00.000Z",
        updatedAt: "2026-12-30T00:00:00.000Z",
      },
    ];

    const digestJakarta = evaluateDailyDigestNotification(
      tasks,
      jakartaNow,
      "07:00",
    );
    expect(digestJakarta).toMatchObject({
      kind: "daily_digest",
      title: "1 task today",
      body: "Morning briefing",
    });

    const utcWall = toTimeZoneWallClockDate(utcMidnight, "UTC");
    expect(evaluateDailyDigestNotification(tasks, utcWall, "07:00")).toBeNull();
  });

  it("reports unconfigured status cleanly when VAPID env vars are missing", async () => {
    delete process.env.VAPID_PUBLIC_KEY;
    delete process.env.VAPID_PRIVATE_KEY;
    delete process.env.TASKRY_APP_PASSWORD;

    const getRes = await getPushConfig(
      new Request("http://localhost/api/push/subscribe"),
    );
    expect(getRes.status).toBe(200);
    await expect(getRes.json()).resolves.toEqual({
      configured: false,
      publicKey: null,
      subscribedCount: 0,
    });

    const postRes = await postPushSubscribe(
      new Request("http://localhost/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      }),
    );
    expect(postRes.status).toBe(503);
  });

  it("rejects unauthorized requests on /api/cron/notifications when CRON_SECRET is set", async () => {
    process.env.CRON_SECRET = "super-secret-cron-token";

    const unauthPost = await postCron(
      new Request("http://localhost/api/cron/notifications", { method: "POST" }),
    );
    expect(unauthPost.status).toBe(401);

    const wrongTokenGet = await getCron(
      new Request("http://localhost/api/cron/notifications", {
        headers: { Authorization: "Bearer wrong" },
      }),
    );
    expect(wrongTokenGet.status).toBe(401);

    delete process.env.VAPID_PUBLIC_KEY;
    delete process.env.VAPID_PRIVATE_KEY;
    const validRes = await postCron(
      new Request("http://localhost/api/cron/notifications", {
        method: "POST",
        headers: { Authorization: "Bearer super-secret-cron-token" },
      }),
    );
    expect(validRes.status).toBe(200);
    await expect(validRes.json()).resolves.toMatchObject({
      ok: true,
      configured: false,
    });
  });
});
