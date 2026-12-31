"use client";

import { useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";
import {
  computeMsUntilNextDigest,
  evaluateDailyDigestNotification,
  evaluateTaskDeadlineNotifications,
  type TaskNotificationItem,
} from "@/lib/utils/notifications";
import type { Task, TaskrySettings } from "@/types/taskry";

const SENT_STORAGE_KEY = "taskry:notifications:sent:v1";
const MAX_SENT_ENTRIES = 200;
const CHECK_INTERVAL_MS = 30_000;

interface UseTaskNotificationsOptions {
  tasks: Task[];
  settings: Pick<
    TaskrySettings,
    | "notificationsEnabled"
    | "deadlineReminderMinutes"
    | "dailyDigestEnabled"
    | "dailyDigestTime"
    | "timeFormat"
  >;
  ready: boolean;
}

function loadSentKeys(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(SENT_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((item): item is string => typeof item === "string"));
  } catch {
    return new Set();
  }
}

function persistSentKeys(keys: Set<string>): void {
  if (typeof window === "undefined") return;
  try {
    const list = Array.from(keys).slice(-MAX_SENT_ENTRIES);
    window.localStorage.setItem(SENT_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota/privacy mode failures.
  }
}

/** Shows a browser OS notification via Service Worker (mobile-compatible) or Notification API. */
export async function showBrowserNotification(
  title: string,
  body: string,
  tag?: string,
): Promise<boolean> {
  if (typeof window === "undefined" || typeof Notification === "undefined") {
    return false;
  }
  if (Notification.permission !== "granted") {
    return false;
  }

  const options: NotificationOptions = {
    body,
    icon: "/icons/icon-192.png",
    badge: "/icons/icon-192.png",
    tag,
    data: { url: "/" },
  };

  try {
    if ("serviceWorker" in navigator) {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration && typeof registration.showNotification === "function") {
        await registration.showNotification(title, options);
        return true;
      }
    }
    new Notification(title, options);
    return true;
  } catch {
    return false;
  }
}

function deliverNotification(item: TaskNotificationItem): void {
  if (item.kind === "deadline_overdue") {
    toast.error(item.title, { description: item.body });
  } else if (item.kind === "deadline_approaching") {
    toast.warning(item.title, { description: item.body });
  } else {
    toast.info(item.title, { description: item.body });
  }

  void showBrowserNotification(item.title, item.body, item.tag);
}

/**
 * Monitors tasks for approaching deadlines, overdue deadlines, and the daily
 * morning summary notification (default 07:00 local time).
 */
export function useTaskNotifications({
  tasks,
  settings,
  ready,
}: UseTaskNotificationsOptions): void {
  const tasksRef = useRef(tasks);
  const settingsRef = useRef(settings);

  useEffect(() => {
    tasksRef.current = tasks;
    settingsRef.current = settings;
  }, [tasks, settings]);

  const checkAndNotify = useCallback(() => {
    if (!ready) return;
    const currentSettings = settingsRef.current;
    const currentTasks = tasksRef.current;
    if (!currentSettings.notificationsEnabled && !currentSettings.dailyDigestEnabled) {
      return;
    }

    const now = new Date();
    const pending: TaskNotificationItem[] = [];

    if (currentSettings.notificationsEnabled) {
      pending.push(
        ...evaluateTaskDeadlineNotifications(
          currentTasks,
          now,
          currentSettings.deadlineReminderMinutes,
          currentSettings.timeFormat,
        ),
      );
    }

    if (currentSettings.dailyDigestEnabled) {
      const digest = evaluateDailyDigestNotification(
        currentTasks,
        now,
        currentSettings.dailyDigestTime,
      );
      if (digest) {
        pending.push(digest);
      }
    }

    if (pending.length === 0) return;

    const sent = loadSentKeys();
    let changed = false;

    for (const item of pending) {
      if (sent.has(item.key)) continue;
      sent.add(item.key);
      changed = true;
      deliverNotification(item);
    }

    if (changed) {
      persistSentKeys(sent);
    }
  }, [ready]);

  useEffect(() => {
    if (!ready) return;
    checkAndNotify();

    const intervalId = window.setInterval(checkAndNotify, CHECK_INTERVAL_MS);

    let digestTimeoutId: number | undefined;
    const scheduleNextDigest = () => {
      if (!settingsRef.current.dailyDigestEnabled) return;
      const delayMs = computeMsUntilNextDigest(
        new Date(),
        settingsRef.current.dailyDigestTime,
      );
      digestTimeoutId = window.setTimeout(() => {
        checkAndNotify();
        scheduleNextDigest();
      }, delayMs);
    };
    scheduleNextDigest();

    const handleVisibility = () => {
      if (!document.hidden) {
        checkAndNotify();
      }
    };
    window.addEventListener("focus", checkAndNotify);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      if (digestTimeoutId !== undefined) {
        window.clearTimeout(digestTimeoutId);
      }
      window.removeEventListener("focus", checkAndNotify);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [
    ready,
    checkAndNotify,
    settings.dailyDigestEnabled,
    settings.dailyDigestTime,
  ]);

  // Re-evaluate promptly when tasks or deadline preferences change.
  useEffect(() => {
    if (!ready) return;
    checkAndNotify();
  }, [
    ready,
    tasks,
    settings.notificationsEnabled,
    settings.deadlineReminderMinutes,
    settings.timeFormat,
    checkAndNotify,
  ]);
}
