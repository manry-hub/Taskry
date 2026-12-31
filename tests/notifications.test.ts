import { describe, expect, it } from "vitest";
import {
  computeMsUntilNextDigest,
  evaluateDailyDigestNotification,
  evaluateTaskDeadlineNotifications,
  getTaskDeadlineInfo,
  parseTimeHm,
} from "@/lib/utils/notifications";
import { taskryDocumentSchema } from "@/lib/validations/taskry";
import type { Task } from "@/types/taskry";

function makeTask(id: string, overrides: Partial<Task> = {}): Task {
  return {
    id,
    title: `Task ${id}`,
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
    ...overrides,
  };
}

describe("Task notifications & daily digest", () => {
  it("hydrates legacy settings documents with notification defaults", () => {
    const parsed = taskryDocumentSchema.parse({
      schemaVersion: 1,
      metadata: {
        createdAt: "2026-12-01T00:00:00.000Z",
        updatedAt: "2026-12-01T00:00:00.000Z",
      },
      settings: {},
      lists: [],
      tasks: [],
    });

    expect(parsed.settings.notificationsEnabled).toBe(true);
    expect(parsed.settings.deadlineReminderMinutes).toBe(30);
    expect(parsed.settings.dailyDigestEnabled).toBe(true);
    expect(parsed.settings.dailyDigestTime).toBe("07:00");
  });

  it("parses valid HH:mm strings and falls back safely to 07:00", () => {
    expect(parseTimeHm("07:30")).toEqual({ hour: 7, minute: 30 });
    expect(parseTimeHm("23:59")).toEqual({ hour: 23, minute: 59 });
    expect(parseTimeHm("invalid")).toEqual({ hour: 7, minute: 0 });
    expect(parseTimeHm(null)).toEqual({ hour: 7, minute: 0 });
  });

  it("prefers endDate and endTime for deadline resolution and skips completed tasks", () => {
    const multiDay = makeTask("m1", {
      date: "2026-12-30",
      endDate: "2027-01-02",
      startTime: "09:00",
      endTime: "17:00",
    });
    expect(getTaskDeadlineInfo(multiDay)).toMatchObject({
      kind: "timed",
      dateIso: "2027-01-02",
      time: "17:00",
    });

    const completed = makeTask("c1", { completed: true, endTime: "10:00" });
    expect(getTaskDeadlineInfo(completed)).toBeNull();
  });

  it("triggers approaching and overdue alerts for timed tasks", () => {
    const now = new Date(2026, 11, 31, 18, 40, 0);
    const tasks = [
      makeTask("soon", {
        title: "Submit report",
        date: "2026-12-31",
        startTime: "19:00",
      }),
      makeTask("late", {
        title: "Standup",
        date: "2026-12-31",
        startTime: "17:00",
        endTime: "18:00",
      }),
      makeTask("far", {
        title: "Later task",
        date: "2026-12-31",
        startTime: "22:00",
      }),
      makeTask("done", {
        title: "Finished",
        date: "2026-12-31",
        startTime: "18:50",
        completed: true,
      }),
    ];

    const alerts = evaluateTaskDeadlineNotifications(tasks, now, 30, "24h");
    expect(alerts).toHaveLength(2);
    expect(alerts.find((a) => a.taskId === "soon")).toMatchObject({
      kind: "deadline_approaching",
      title: "Deadline in 20 min",
    });
    expect(alerts.find((a) => a.taskId === "late")).toMatchObject({
      kind: "deadline_overdue",
      title: "Deadline passed",
    });
  });

  it("groups multiple past-due date-only tasks into one summary alert", () => {
    const now = new Date(2026, 11, 31, 10, 0, 0);
    const tasks = [
      makeTask("o1", { title: "Alpha", date: "2026-12-29" }),
      makeTask("o2", { title: "Beta", date: "2026-12-30" }),
      makeTask("today", { title: "Today item", date: "2026-12-31" }),
    ];

    const alerts = evaluateTaskDeadlineNotifications(tasks, now, 30, "24h");
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toMatchObject({
      kind: "deadline_overdue",
      title: "2 overdue tasks",
      body: "Alpha, Beta",
    });
  });

  it("emits daily digest only at or after scheduled time (07:00 default)", () => {
    const tasks = [
      makeTask("t1", { title: "MANPRO", date: "2026-12-31", position: 0 }),
      makeTask("t2", {
        title: "Pengumuman",
        date: "2026-12-31",
        position: 1,
      }),
      makeTask("t3", { title: "Done today", date: "2026-12-31", completed: true }),
      makeTask("o1", { title: "Old task", date: "2026-12-28" }),
    ];

    const beforeSeven = new Date(2026, 11, 31, 6, 59, 59);
    expect(evaluateDailyDigestNotification(tasks, beforeSeven, "07:00")).toBeNull();

    const atSeven = new Date(2026, 11, 31, 7, 0, 0);
    const digest = evaluateDailyDigestNotification(tasks, atSeven, "07:00");
    expect(digest).toMatchObject({
      kind: "daily_digest",
      key: "daily-digest:2026-12-31:07:00",
      title: "2 tasks today",
      body: "MANPRO, Pengumuman · 1 overdue",
    });
  });

  it("handles empty daily digest cleanly and computes next trigger delay", () => {
    const morning = new Date(2026, 11, 31, 7, 30, 0);
    const digest = evaluateDailyDigestNotification([], morning, "07:00");
    expect(digest).toMatchObject({
      kind: "daily_digest",
      title: "Today's Tasks",
      body: "No tasks scheduled for today.",
    });

    const beforeSeven = new Date(2026, 11, 31, 6, 30, 0);
    expect(computeMsUntilNextDigest(beforeSeven, "07:00")).toBe(30 * 60_000);

    const afterSeven = new Date(2026, 11, 31, 8, 0, 0);
    expect(computeMsUntilNextDigest(afterSeven, "07:00")).toBe(23 * 3600_000);
  });
});
