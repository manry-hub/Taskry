import { parseIsoDate } from "@/lib/utils/dates";
import {
  appendTaskActivity,
  createTaskActivityEntry,
  formatShortIsoDate,
} from "@/lib/utils/task-activity";
import type { Subtask, Task, TimeFormat } from "@/types/taskry";

/**
 * Rolls uncompleted tasks with a past date (< todayIso) forward to todayIso.
 * When options.onlyAutoMoveEnabled is true, only tasks with autoMoveToToday === true
 * or an endDate move forward, stopping at endDate once todayIso passes endDate.
 * Returns { tasks, changed } without mutating the input array.
 */
export function rollOverOldTasks(
  tasks: Task[],
  todayIso: string,
  nowIso: string = new Date().toISOString(),
  options?: { onlyAutoMoveEnabled?: boolean },
): { tasks: Task[]; changed: boolean } {
  const onlyOptIn = options?.onlyAutoMoveEnabled === true;
  let changed = false;
  const nextTasks = tasks.map((task) => {
    const isOptIn = Boolean(task.autoMoveToToday || task.endDate);
    if (onlyOptIn && !isOptIn) return task;
    if (!task.completed && task.date && task.date < todayIso) {
      const targetDate =
        onlyOptIn && task.endDate && todayIso > task.endDate
          ? task.endDate
          : todayIso;
      if (targetDate > task.date) {
        changed = true;
        const entry = createTaskActivityEntry(
          "auto_moved",
          `Auto-moved: ${formatShortIsoDate(task.date)} → ${formatShortIsoDate(targetDate)}`,
          nowIso,
        );
        return {
          ...task,
          startDate: task.startDate ?? task.date,
          date: targetDate,
          activityLog: appendTaskActivity(task.activityLog, [entry]),
          updatedAt: nowIso,
        };
      }
    }
    return task;
  });
  return { tasks: nextTasks, changed };
}

/** Stably sorts tasks so completed items appear at the bottom when enabled. */
export function sortTasksWithCompletedLast(
  tasks: Task[],
  moveCompletedToBottom: boolean,
): Task[] {
  const ordered = [...tasks].sort((a, b) => a.position - b.position);
  if (!moveCompletedToBottom) return ordered;
  return [
    ...ordered.filter((t) => !t.completed),
    ...ordered.filter((t) => t.completed),
  ];
}

/** Stably sorts subtasks so completed items appear at the bottom when enabled. */
export function sortSubtasksWithCompletedLast(
  subtasks: Subtask[],
  moveCompletedSubtasksToBottom: boolean,
): Subtask[] {
  const ordered = [...subtasks].sort((a, b) => a.position - b.position);
  if (!moveCompletedSubtasksToBottom) return ordered;
  return [
    ...ordered.filter((s) => !s.completed),
    ...ordered.filter((s) => s.completed),
  ];
}

/** Formats an HH:mm 24-hour time string according to user preference. */
export function formatTaskTime(
  time24: string | null,
  timeFormat: TimeFormat,
): string | null {
  if (!time24) return null;
  if (timeFormat === "24h") return time24;

  const [hourStr, minuteStr] = time24.split(":");
  const hour24 = Number.parseInt(hourStr ?? "", 10);
  if (Number.isNaN(hour24)) return time24;

  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${minuteStr ?? "00"} ${period}`;
}

/** Validates and normalizes an external URL to safe http(s) or returns null. */
export function sanitizeExternalUrl(
  rawUrl: string | null | undefined,
): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return null;

  const candidate =
    trimmed.startsWith("http://") || trimmed.startsWith("https://")
      ? trimmed
      : trimmed.includes(":")
        ? trimmed
        : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/** Generates HH:mm 24-hour time values with display labels in 12h or 24h format. */
export function getTimeSlotOptions(
  timeFormat: TimeFormat,
  stepMinutes: number = 30,
): Array<{ value: string; label: string }> {
  const slots: Array<{ value: string; label: string }> = [];
  for (let total = 0; total < 24 * 60; total += stepMinutes) {
    const h = String(Math.floor(total / 60)).padStart(2, "0");
    const m = String(total % 60).padStart(2, "0");
    const value = `${h}:${m}`;
    slots.push({
      value,
      label: formatTaskTime(value, timeFormat) ?? value,
    });
  }
  return slots;
}

export interface TaskTimeWindowStatus {
  status: "upcoming" | "active" | "ended";
  label: string;
}

function formatHmsCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

function formatCompactDuration(totalMinutes: number): string {
  const safe = Math.max(1, Math.round(totalMinutes));
  const hours = Math.floor(safe / 60);
  const minutes = safe % 60;
  if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h`;
  return `${minutes}m`;
}

/** Computes live timer/countdown status when both startTime and endTime are set. */
export function getTaskTimeWindowStatus(
  dateIso: string | null,
  startTime: string | null,
  endTime: string | null,
  nowMs: number = Date.now(),
): TaskTimeWindowStatus | null {
  if (!startTime || !endTime) return null;
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);
  if (
    Number.isNaN(sh) ||
    Number.isNaN(sm) ||
    Number.isNaN(eh) ||
    Number.isNaN(em)
  ) {
    return null;
  }

  const startTotalMin = sh * 60 + sm;
  const endTotalMin = eh * 60 + em;
  if (endTotalMin <= startTotalMin) return null;

  if (!dateIso) {
    return {
      status: "upcoming",
      label: formatCompactDuration(endTotalMin - startTotalMin),
    };
  }

  const baseDate = parseIsoDate(dateIso);
  const startDate = new Date(baseDate);
  startDate.setHours(sh, sm, 0, 0);
  const endDate = new Date(baseDate);
  endDate.setHours(eh, em, 0, 0);

  const startMs = startDate.getTime();
  const endMs = endDate.getTime();

  if (nowMs < startMs) {
    const diffMin = Math.ceil((startMs - nowMs) / 60000);
    if (diffMin <= 24 * 60) {
      return {
        status: "upcoming",
        label: `In ${formatCompactDuration(diffMin)}`,
      };
    }
    return {
      status: "upcoming",
      label: formatCompactDuration(endTotalMin - startTotalMin),
    };
  }

  if (nowMs < endMs) {
    return {
      status: "active",
      label: `${formatHmsCountdown((endMs - nowMs) / 1000)} left`,
    };
  }

  return {
    status: "ended",
    label: "Ended",
  };
}
