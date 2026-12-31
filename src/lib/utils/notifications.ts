import { formatIsoDate, isTaskOnDate, parseIsoDate } from "@/lib/utils/dates";
import { formatTaskTime } from "@/lib/utils/settings-effects";
import type { Task, TimeFormat } from "@/types/taskry";

export type TaskNotificationKind =
  | "deadline_approaching"
  | "deadline_overdue"
  | "daily_digest";

export interface TaskNotificationItem {
  /** Deduplication key persisted in localStorage so an alert only fires once. */
  key: string;
  kind: TaskNotificationKind;
  title: string;
  body: string;
  tag: string;
  taskId?: string;
}

export interface TaskDeadlineInfo {
  kind: "timed" | "date_only";
  dateIso: string;
  time: string | null;
  deadlineMs: number;
}

const DEFAULT_DIGEST_HOUR = 7;
const DEFAULT_DIGEST_MINUTE = 0;

/** Parses an HH:mm 24-hour string into hour/minute numbers, falling back to 07:00. */
export function parseTimeHm(time: string | null | undefined): {
  hour: number;
  minute: number;
} {
  if (!time) {
    return { hour: DEFAULT_DIGEST_HOUR, minute: DEFAULT_DIGEST_MINUTE };
  }
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  if (!match) {
    return { hour: DEFAULT_DIGEST_HOUR, minute: DEFAULT_DIGEST_MINUTE };
  }
  return {
    hour: Number.parseInt(match[1], 10),
    minute: Number.parseInt(match[2], 10),
  };
}

/**
 * Resolves the effective deadline timestamp for an uncompleted task.
 * Multi-day tasks use `endDate` as their deadline date; timed tasks prefer `endTime`
 * over `startTime`.
 */
export function getTaskDeadlineInfo(task: Task): TaskDeadlineInfo | null {
  if (task.completed) return null;

  const dateIso =
    task.endDate && task.date && task.endDate > task.date
      ? task.endDate
      : (task.date ?? task.endDate ?? null);
  if (!dateIso) return null;

  const time = task.endTime ?? task.startTime ?? null;
  const baseDate = parseIsoDate(dateIso);

  if (time) {
    const { hour, minute } = parseTimeHm(time);
    baseDate.setHours(hour, minute, 0, 0);
    return {
      kind: "timed",
      dateIso,
      time,
      deadlineMs: baseDate.getTime(),
    };
  }

  baseDate.setHours(23, 59, 59, 999);
  return {
    kind: "date_only",
    dateIso,
    time: null,
    deadlineMs: baseDate.getTime(),
  };
}

function formatTaskListPreview(titles: string[], maxItems = 3): string {
  const shown = titles.slice(0, maxItems);
  const remaining = titles.length - shown.length;
  const joined = shown.join(", ");
  return remaining > 0 ? `${joined} (+${remaining} more)` : joined;
}

/**
 * Evaluates all uncompleted tasks for approaching deadlines (within `leadMinutes`)
 * and overdue deadlines relative to `now`.
 * Past-due date-only tasks are grouped into a single daily summary to avoid alert spam.
 */
export function evaluateTaskDeadlineNotifications(
  tasks: Task[],
  now: Date,
  leadMinutes: number,
  timeFormat: TimeFormat = "24h",
): TaskNotificationItem[] {
  const alerts: TaskNotificationItem[] = [];
  const nowMs = now.getTime();
  const todayIso = formatIsoDate(now);
  const leadMs = Math.max(1, leadMinutes) * 60_000;
  const overdueDateOnly: Task[] = [];

  for (const task of tasks) {
    const info = getTaskDeadlineInfo(task);
    if (!info) continue;

    if (info.kind === "timed" && info.time) {
      const formattedTime = formatTaskTime(info.time, timeFormat) ?? info.time;
      if (nowMs >= info.deadlineMs) {
        const isPastDay = info.dateIso < todayIso;
        alerts.push({
          key: `overdue:${task.id}:${info.dateIso}:${info.time}`,
          kind: "deadline_overdue",
          title: "Deadline passed",
          body: isPastDay
            ? `"${task.title}" was due on ${info.dateIso} at ${formattedTime}.`
            : `"${task.title}" was due at ${formattedTime}.`,
          tag: `taskry-overdue-${task.id}`,
          taskId: task.id,
        });
      } else if (info.deadlineMs - nowMs <= leadMs) {
        const remainingMinutes = Math.max(
          1,
          Math.ceil((info.deadlineMs - nowMs) / 60_000),
        );
        alerts.push({
          key: `approaching:${task.id}:${info.dateIso}:${info.time}:${leadMinutes}`,
          kind: "deadline_approaching",
          title: `Deadline in ${remainingMinutes} min`,
          body: `"${task.title}" is due at ${formattedTime}.`,
          tag: `taskry-soon-${task.id}`,
          taskId: task.id,
        });
      }
      continue;
    }

    if (info.dateIso < todayIso) {
      overdueDateOnly.push(task);
    }
  }

  if (overdueDateOnly.length === 1) {
    const task = overdueDateOnly[0];
    const deadlineDate =
      task.endDate && task.date && task.endDate > task.date
        ? task.endDate
        : (task.date ?? todayIso);
    alerts.push({
      key: `overdue-date:${task.id}:${todayIso}`,
      kind: "deadline_overdue",
      title: "Overdue task",
      body: `"${task.title}" was due on ${deadlineDate}.`,
      tag: `taskry-overdue-date-${todayIso}`,
      taskId: task.id,
    });
  } else if (overdueDateOnly.length > 1) {
    const preview = formatTaskListPreview(overdueDateOnly.map((t) => t.title));
    alerts.push({
      key: `overdue-date-summary:${todayIso}:${overdueDateOnly.length}`,
      kind: "deadline_overdue",
      title: `${overdueDateOnly.length} overdue tasks`,
      body: preview,
      tag: `taskry-overdue-date-${todayIso}`,
    });
  }

  return alerts;
}

/**
 * Evaluates whether the daily morning task summary (default 07:00 local time)
 * should fire for `now`. Returns `null` before the scheduled time.
 */
export function evaluateDailyDigestNotification(
  tasks: Task[],
  now: Date,
  digestTime: string = "07:00",
): TaskNotificationItem | null {
  const { hour, minute } = parseTimeHm(digestTime);
  const scheduledToday = new Date(now);
  scheduledToday.setHours(hour, minute, 0, 0);

  if (now.getTime() < scheduledToday.getTime()) {
    return null;
  }

  const todayIso = formatIsoDate(now);
  const todayTasks = tasks
    .filter((task) => !task.completed && isTaskOnDate(task, todayIso))
    .sort((a, b) => a.position - b.position);

  const overdueCount = tasks.filter((task) => {
    if (task.completed) return false;
    const effectiveEnd =
      task.endDate && task.date && task.endDate > task.date
        ? task.endDate
        : task.date;
    return Boolean(effectiveEnd && effectiveEnd < todayIso);
  }).length;

  const key = `daily-digest:${todayIso}:${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;

  if (todayTasks.length === 0) {
    return {
      key,
      kind: "daily_digest",
      title: "Today's Tasks",
      body:
        overdueCount > 0
          ? `No tasks scheduled today. ${overdueCount} overdue ${overdueCount === 1 ? "task" : "tasks"} pending.`
          : "No tasks scheduled for today.",
      tag: `taskry-digest-${todayIso}`,
    };
  }

  const taskWord = todayTasks.length === 1 ? "task" : "tasks";
  const overdueSuffix =
    overdueCount > 0 ? ` · ${overdueCount} overdue` : "";

  return {
    key,
    kind: "daily_digest",
    title: `${todayTasks.length} ${taskWord} today`,
    body: `${formatTaskListPreview(todayTasks.map((t) => t.title))}${overdueSuffix}`,
    tag: `taskry-digest-${todayIso}`,
  };
}

/** Returns true when `tz` is a recognized IANA timezone string. */
export function isValidTimeZone(tz: string | null | undefined): boolean {
  if (!tz || typeof tz !== "string" || tz.length > 64) return false;
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/**
 * Converts a UTC instant into a wall-clock Date whose local getters
 * (`getFullYear`, `getMonth`, `getDate`, `getHours`, `getMinutes`) match the
 * given IANA timezone. Enables reusing client alert evaluators on UTC servers.
 */
export function toTimeZoneWallClockDate(
  utcNow: Date,
  timeZone: string = "UTC",
): Date {
  const safeTz = isValidTimeZone(timeZone) ? timeZone : "UTC";
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: safeTz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(utcNow);

  const read = (type: Intl.DateTimeFormatPartTypes, fallback = 0): number => {
    const raw = parts.find((p) => p.type === type)?.value;
    const num = Number.parseInt(raw ?? "", 10);
    return Number.isNaN(num) ? fallback : num;
  };

  return new Date(
    read("year", utcNow.getUTCFullYear()),
    read("month", utcNow.getUTCMonth() + 1) - 1,
    read("day", utcNow.getUTCDate()),
    read("hour", utcNow.getUTCHours()),
    read("minute", utcNow.getUTCMinutes()),
    read("second", utcNow.getUTCSeconds()),
    0,
  );
}

/** Returns milliseconds until the next local occurrence of `digestTime` (HH:mm). */
export function computeMsUntilNextDigest(
  now: Date,
  digestTime: string = "07:00",
): number {
  const { hour, minute } = parseTimeHm(digestTime);
  const target = new Date(now);
  target.setHours(hour, minute, 0, 0);
  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1);
  }
  return Math.max(1000, target.getTime() - now.getTime());
}
