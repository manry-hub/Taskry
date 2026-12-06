"use client";

import { useState, type ChangeEvent } from "react";
import { useTheme } from "next-themes";
import { Download, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getTodayIsoDate } from "@/lib/utils/dates";
import { taskryDocumentSchema } from "@/lib/validations/taskry";
import type { TaskryDocument, TaskrySettings } from "@/types/taskry";

interface SettingsViewProps {
  document: TaskryDocument;
  onUpdateSettings: (patch: Partial<TaskrySettings>) => void;
  onImportDocument: (doc: TaskryDocument, mode: "replace" | "merge") => void;
}

/** Application preferences and Zod-validated JSON backup export/import view. */
export function SettingsView({
  document,
  onUpdateSettings,
  onImportDocument,
}: SettingsViewProps) {
  const { setTheme } = useTheme();
  const [pendingImport, setPendingImport] = useState<TaskryDocument | null>(
    null,
  );
  const [importError, setImportError] = useState<string | null>(null);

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
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Settings & Backup</h2>
        <p className="text-xs text-muted-foreground">
          Preferences are stored in your canonical GitHub JSON document.
        </p>
      </div>

      <section className="space-y-4 rounded-lg border border-border bg-card p-4">
        <h3 className="text-sm font-semibold">Appearance & Calendar</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Theme
            </label>
            <select
              value={document.settings.theme}
              onChange={(e) => {
                const theme = e.target.value as TaskrySettings["theme"];
                setTheme(theme);
                onUpdateSettings({ theme });
              }}
              className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm"
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Week Starts On
            </label>
            <select
              value={document.settings.weekStartsOn}
              onChange={(e) =>
                onUpdateSettings({ weekStartsOn: Number(e.target.value) })
              }
              className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm"
            >
              <option value={1}>Monday</option>
              <option value={0}>Sunday</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Time Format
            </label>
            <select
              value={document.settings.timeFormat}
              onChange={(e) =>
                onUpdateSettings({
                  timeFormat: e.target.value as TaskrySettings["timeFormat"],
                })
              }
              className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm"
            >
              <option value="24h">24-hour</option>
              <option value="12h">12-hour</option>
            </select>
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-lg border border-border bg-card p-4">
        <div>
          <h3 className="text-sm font-semibold">JSON Backup & Restore</h3>
          <p className="text-xs text-muted-foreground">
            Export or import a Zod-validated `schemaVersion: 1` JSON snapshot.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export JSON
          </Button>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border bg-background px-3.5 py-2 text-sm font-medium hover:bg-accent">
            <Upload className="h-4 w-4" />
            Import JSON
            <input
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={handleFileSelect}
            />
          </label>
        </div>

        {importError ? (
          <p className="text-xs text-destructive">{importError}</p>
        ) : null}

        {pendingImport ? (
          <div className="space-y-3 rounded-md border border-border bg-muted/40 p-3 text-xs">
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
      </section>
    </div>
  );
}
