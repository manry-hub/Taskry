"use client";

import { useState, type ChangeEvent, type ReactNode } from "react";
import { useTheme } from "next-themes";
import { Download, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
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
          htmlFor="setting-custom-list"
          label="Custom List"
          description="Show custom lists in the sidebar and task views."
          control={
            <Switch
              id="setting-custom-list"
              checked={settings.showCustomLists}
              onCheckedChange={(checked) =>
                onUpdateSettings({ showCustomLists: checked })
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
          htmlFor="setting-move-old"
          label="Automatically move old tasks"
          description="Roll uncompleted past tasks forward to today."
          control={
            <Switch
              id="setting-move-old"
              checked={settings.autoMoveOldTasks}
              onCheckedChange={(checked) =>
                onUpdateSettings({ autoMoveOldTasks: checked })
              }
            />
          }
        />
        <SettingRow
          htmlFor="setting-week-monday"
          label="The week starts on Monday"
          description="Toggle off to start the weekly board on Sunday."
          control={
            <Switch
              id="setting-week-monday"
              checked={settings.weekStartsOn === 1}
              onCheckedChange={(checked) =>
                onUpdateSettings({ weekStartsOn: checked ? 1 : 0 })
              }
            />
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
        <SettingRow
          htmlFor="setting-list-cols"
          label="Custom list columns"
          description={`${settings.customListColumns} ${settings.customListColumns === 1 ? "column" : "columns"} in list views`}
          control={
            <div className="flex items-center gap-2">
              <Slider
                id="setting-list-cols"
                min={1}
                max={4}
                value={settings.customListColumns}
                onValueChange={(value) =>
                  onUpdateSettings({ customListColumns: value })
                }
              />
              <span className="w-5 text-right text-xs font-medium tabular-nums">
                {settings.customListColumns}
              </span>
            </div>
          }
        />
      </section>

      {/* 4. Data */}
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
              to GitHub.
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
