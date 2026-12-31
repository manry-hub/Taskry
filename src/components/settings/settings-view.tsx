"use client";

import {
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type ReactNode,
} from "react";
import { useTheme } from "next-themes";
import { Bell, Download, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { PushNotificationsRow } from "@/components/settings/push-notifications-row";
import { SharedLinksSection } from "@/components/settings/shared-links-section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { showBrowserNotification } from "@/hooks/use-task-notifications";
import { getTodayIsoDate } from "@/lib/utils/dates";
import { taskryDocumentSchema } from "@/lib/validations/taskry";
import type { TaskryDocument, TaskrySettings } from "@/types/taskry";

interface SettingsViewProps {
  document: TaskryDocument;
  onUpdateSettings: (patch: Partial<TaskrySettings>) => void;
  onImportDocument: (doc: TaskryDocument, mode: "replace" | "merge") => void;
  onClearData: () => void;
}

function SettingRow({
  label,
  description,
  htmlFor,
  control,
}: {
  label: string;
  description?: string;
  htmlFor?: string;
  control: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <div className="min-w-0">
        <label
          htmlFor={htmlFor}
          className="block text-sm font-medium text-foreground"
        >
          {label}
        </label>
        {description ? (
          <p className="text-xs text-muted-foreground">{description}</p>
        ) : null}
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  );
}

/** 4-section Settings view (General, Behavior, Display, Data). */
export function SettingsView({
  document,
  onUpdateSettings,
  onImportDocument,
  onClearData,
}: SettingsViewProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [pendingImport, setPendingImport] = useState<TaskryDocument | null>(
    null,
  );
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [permissionOverride, setPermissionOverride] = useState<
    NotificationPermission | "unsupported" | null
  >(null);
  const detectedPermission = useSyncExternalStore<
    NotificationPermission | "unsupported"
  >(
    () => () => {},
    () =>
      typeof Notification === "undefined"
        ? "unsupported"
        : Notification.permission,
    () => "default",
  );
  const notificationPermission = permissionOverride ?? detectedPermission;

  const handleRequestNotifications = async () => {
    if (typeof window === "undefined" || typeof Notification === "undefined") {
      setPermissionOverride("unsupported");
      toast.error("Browser notifications are not supported on this device.");
      return;
    }
    const result = await Notification.requestPermission();
    setPermissionOverride(result);
    if (result === "granted") {
      toast.success("Browser notifications enabled.");
      void showBrowserNotification(
        "Taskry notifications enabled",
        "You will be notified for deadlines and your daily task summary.",
        "taskry-permission-ok",
      );
    } else if (result === "denied") {
      toast.error(
        "Notifications blocked. Enable them in your browser site settings.",
      );
    }
  };

  const handleTestNotification = async () => {
    const shown = await showBrowserNotification(
      "Taskry test notification",
      "Deadline and morning summary notifications are ready.",
      "taskry-test",
    );
    if (shown) {
      toast.success("Test notification sent.");
    } else {
      toast.info("In-app notification ready", {
        description:
          notificationPermission === "granted"
            ? "Could not display system notification."
            : "Enable browser notifications above to receive system alerts.",
      });
    }
  };

  const settings = document.settings;
  const isDarkTheme =
    settings.theme === "dark" ||
    (settings.theme === "system" && resolvedTheme === "dark");

  const handleExport = () => {
    const serialized = JSON.stringify(document, null, 2);
    const blob = new Blob([serialized], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = window.document.createElement("a");
    anchor.href = url;
    anchor.download = `taskry-backup-${getTodayIsoDate()}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("Exported Taskry JSON backup.");
  };

  const handleFileSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    setPendingImport(null);
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsedJson: unknown = JSON.parse(text);
      const validated = taskryDocumentSchema.parse(parsedJson);
      setPendingImport(validated);
    } catch {
      setImportError(
        "Invalid backup file. Expected a valid schemaVersion 1 Taskry JSON document.",
      );
    }
  };

  const confirmImport = (mode: "replace" | "merge") => {
    if (!pendingImport) return;
    onImportDocument(pendingImport, mode);
    toast.success(
      mode === "replace"
        ? "Replaced data from backup and queued sync."
        : "Merged backup into current tasks and queued sync.",
    );
    setPendingImport(null);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 pb-8">
      <div>
        <h2 className="text-lg font-semibold">Settings</h2>
        <p className="text-xs text-muted-foreground">
          Configure workspace modules, task behavior, display density, and JSON
          data.
        </p>
      </div>

      {/* 1. General */}
      <section className="divide-y divide-border rounded-lg border border-border bg-card px-4 py-2">
        <h3 className="py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          General
        </h3>
        <SettingRow
          htmlFor="setting-calendar"
          label="Calendar"
          description="Show the weekly calendar board and navigation."
          control={
            <Switch
              id="setting-calendar"
              checked={settings.showCalendar}
              onCheckedChange={(checked) =>
                onUpdateSettings({ showCalendar: checked })
              }
            />
          }
        />
        <SettingRow
          htmlFor="setting-pomodoro-music"
          label="Pomodoro focus music"
          description="Play background focus music while the Pomodoro Focus timer is running."
          control={
            <Switch
              id="setting-pomodoro-music"
              checked={settings.pomodoroPlayMusic}
              onCheckedChange={(checked) =>
                onUpdateSettings({ pomodoroPlayMusic: checked })
              }
            />
          }
        />
      </section>

      {/* 2. Behavior */}
      <section className="divide-y divide-border rounded-lg border border-border bg-card px-4 py-2">
        <h3 className="py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Behavior
        </h3>
        <SettingRow
          htmlFor="setting-week-start"
          label="The week starts on"
          description="Choose the first day of the weekly planner."
          control={
            <select
              id="setting-week-start"
              value={
                settings.weekStartsOn === 1
                  ? "monday"
                  : settings.weekStartsOn === 0
                    ? "sunday"
                    : typeof settings.weekStartsOn === "string"
                      ? settings.weekStartsOn
                      : "monday"
              }
              onChange={(e) =>
                onUpdateSettings({
                  weekStartsOn: e.target.value as "monday" | "sunday" | "today",
                })
              }
              className="h-8 rounded-md border border-input bg-background px-2.5 text-sm"
            >
              <option value="monday">Monday</option>
              <option value="sunday">Sunday</option>
              <option value="today">Today</option>
            </select>
          }
        />
        <SettingRow
          htmlFor="setting-time-format"
          label="Time format"
          control={
            <select
              id="setting-time-format"
              value={settings.timeFormat}
              onChange={(e) =>
                onUpdateSettings({
                  timeFormat: e.target.value as TaskrySettings["timeFormat"],
                })
              }
              className="h-8 rounded-md border border-input bg-background px-2.5 text-sm"
            >
              <option value="24h">24-hour</option>
              <option value="12h">12-hour</option>
            </select>
          }
        />
        <SettingRow
          htmlFor="setting-completed-bottom"
          label="Move completed tasks to bottom"
          control={
            <Switch
              id="setting-completed-bottom"
              checked={settings.moveCompletedToBottom}
              onCheckedChange={(checked) =>
                onUpdateSettings({ moveCompletedToBottom: checked })
              }
            />
          }
        />
        <SettingRow
          htmlFor="setting-subtasks-bottom"
          label="Move completed sub-tasks to bottom"
          control={
            <Switch
              id="setting-subtasks-bottom"
              checked={settings.moveCompletedSubtasksToBottom}
              onCheckedChange={(checked) =>
                onUpdateSettings({ moveCompletedSubtasksToBottom: checked })
              }
            />
          }
        />
      </section>

      {/* 3. Display */}
      <section className="divide-y divide-border rounded-lg border border-border bg-card px-4 py-2">
        <h3 className="py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Display
        </h3>
        <SettingRow
          htmlFor="setting-dark-theme"
          label="Dark theme"
          control={
            <Switch
              id="setting-dark-theme"
              checked={isDarkTheme}
              onCheckedChange={(checked) => {
                const nextTheme = checked ? "dark" : "light";
                setTheme(nextTheme);
                onUpdateSettings({ theme: nextTheme });
              }}
            />
          }
        />
        <SettingRow
          htmlFor="setting-calendar-cols"
          label="Calendar columns"
          description={`${settings.calendarColumns} ${settings.calendarColumns === 1 ? "column" : "columns"} visible on desktop`}
          control={
            <div className="flex items-center gap-2">
              <Slider
                id="setting-calendar-cols"
                min={1}
                max={7}
                value={settings.calendarColumns}
                onValueChange={(value) =>
                  onUpdateSettings({ calendarColumns: value })
                }
              />
              <span className="w-5 text-right text-xs font-medium tabular-nums">
                {settings.calendarColumns}
              </span>
            </div>
          }
        />
      </section>

      {/* 4. Notifications */}
      <section className="divide-y divide-border rounded-lg border border-border bg-card px-4 py-2">
        <h3 className="py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Notifications
        </h3>
        <SettingRow
          htmlFor="setting-notifications-enabled"
          label="Deadline & overdue alerts"
          description="Notify when a task deadline is approaching or has passed."
          control={
            <Switch
              id="setting-notifications-enabled"
              checked={settings.notificationsEnabled}
              onCheckedChange={(checked) =>
                onUpdateSettings({ notificationsEnabled: checked })
              }
            />
          }
        />
        <SettingRow
          htmlFor="setting-reminder-lead"
          label="Remind before deadline"
          description="How early to warn before a scheduled task time."
          control={
            <select
              id="setting-reminder-lead"
              value={String(settings.deadlineReminderMinutes)}
              disabled={!settings.notificationsEnabled}
              onChange={(e) =>
                onUpdateSettings({
                  deadlineReminderMinutes: Number.parseInt(e.target.value, 10),
                })
              }
              className="h-8 rounded-md border border-input bg-background px-2.5 text-sm disabled:opacity-50"
            >
              <option value="5">5 minutes</option>
              <option value="10">10 minutes</option>
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="60">1 hour</option>
              <option value="120">2 hours</option>
            </select>
          }
        />
        <SettingRow
          htmlFor="setting-daily-digest"
          label="Daily morning summary"
          description="Summarize today's tasks once a day at your chosen time."
          control={
            <Switch
              id="setting-daily-digest"
              checked={settings.dailyDigestEnabled}
              onCheckedChange={(checked) =>
                onUpdateSettings({ dailyDigestEnabled: checked })
              }
            />
          }
        />
        <SettingRow
          htmlFor="setting-daily-digest-time"
          label="Daily summary time"
          description="Local time for the daily task summary notification."
          control={
            <Input
              id="setting-daily-digest-time"
              type="time"
              disabled={!settings.dailyDigestEnabled}
              value={settings.dailyDigestTime}
              onChange={(e) => {
                if (/^([01]\d|2[0-3]):[0-5]\d$/.test(e.target.value)) {
                  onUpdateSettings({ dailyDigestTime: e.target.value });
                }
              }}
              className="h-8 w-28 text-xs scheme-light dark:scheme-dark"
            />
          }
        />
        <div className="flex flex-wrap items-center justify-between gap-2 py-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground">
              Browser permission:{" "}
              <span className="font-normal text-muted-foreground capitalize">
                {notificationPermission === "default"
                  ? "not enabled"
                  : notificationPermission}
              </span>
            </p>
            <p className="text-xs text-muted-foreground">
              Alerts fire while Taskry is open or upon reopening after the
              scheduled time.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {notificationPermission !== "granted" &&
            notificationPermission !== "unsupported" ? (
              <Button
                type="button"
                size="sm"
                onClick={() => void handleRequestNotifications()}
              >
                <Bell className="h-3.5 w-3.5" />
                Enable notifications
              </Button>
            ) : null}
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void handleTestNotification()}
            >
              Test
            </Button>
          </div>
        </div>
        <PushNotificationsRow />
      </section>

      {/* 5. Shared Links */}
      <SharedLinksSection />

      {/* 6. Data */}
      <section className="space-y-3 rounded-lg border border-border bg-card p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Data
        </h3>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button type="button" variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export data
          </Button>

          <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-border bg-background px-3.5 text-sm font-medium hover:bg-accent">
            <Upload className="h-4 w-4" />
            Import data
            <input
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={handleFileSelect}
            />
          </label>

          <Button
            type="button"
            variant="destructive"
            onClick={() => setConfirmClearOpen((v) => !v)}
          >
            <Trash2 className="h-4 w-4" />
            Clear data
          </Button>
        </div>

        {importError ? (
          <p className="text-xs text-destructive">{importError}</p>
        ) : null}

        {pendingImport ? (
          <div className="space-y-2.5 rounded-md border border-border bg-muted/40 p-3 text-xs">
            <p className="font-medium">
              Validated backup ready: {pendingImport.tasks.length} tasks,{" "}
              {pendingImport.lists.length} lists (schema v
              {pendingImport.schemaVersion}).
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => confirmImport("merge")}
              >
                Merge with Current
              </Button>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={() => confirmImport("replace")}
              >
                Replace All Data
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setPendingImport(null)}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : null}

        {confirmClearOpen ? (
          <div className="space-y-2.5 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs">
            <p className="font-medium text-destructive">
              Clear all tasks and custom lists? This will sync the empty state
              to the database.
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={() => {
                  onClearData();
                  setConfirmClearOpen(false);
                  toast.success("All tasks and lists cleared.");
                }}
              >
                Confirm Clear Data
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setConfirmClearOpen(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
