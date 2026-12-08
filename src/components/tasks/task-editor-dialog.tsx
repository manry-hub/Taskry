"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Check, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { sortSubtasksWithCompletedLast } from "@/lib/utils/settings-effects";
import type {
  RecurrenceFrequency,
  Subtask,
  Task,
  TaskPriority,
  TimeFormat,
} from "@/types/taskry";

const ACCENT_COLOR_PRESETS = [
  { label: "Blue", value: "#3b82f6" },
  { label: "Emerald", value: "#10b981" },
  { label: "Amber", value: "#f59e0b" },
  { label: "Violet", value: "#8b5cf6" },
  { label: "Rose", value: "#f43f5e" },
  { label: "Cyan", value: "#06b6d4" },
];

const WEEKDAY_OPTIONS = [
  { label: "Sun", value: 0 },
  { label: "Mon", value: 1 },
  { label: "Tue", value: 2 },
  { label: "Wed", value: 3 },
  { label: "Thu", value: 4 },
  { label: "Fri", value: 5 },
  { label: "Sat", value: 6 },
];

interface TaskEditorDialogProps {
  task: Task | null;
  timeFormat?: TimeFormat;
  moveCompletedSubtasksToBottom?: boolean;
  onClose: () => void;
  onSave: (taskId: string, patch: Partial<Task>) => void;
  onDelete: (taskId: string) => void;
  onDeleteSeries?: (taskId: string) => void;
}

/** Modal editor for full task details, Markdown notes, recurrence, and subtasks. */
export function TaskEditorDialog({
  task,
  timeFormat = "24h",
  moveCompletedSubtasksToBottom = true,
  onClose,
  onSave,
  onDelete,
  onDeleteSeries,
}: TaskEditorDialogProps) {
  if (!task) return null;

  return (
    <TaskEditorDialogInner
      key={task.id}
      task={task}
      timeFormat={timeFormat}
      moveCompletedSubtasksToBottom={moveCompletedSubtasksToBottom}
      onClose={onClose}
      onSave={onSave}
      onDelete={onDelete}
      onDeleteSeries={onDeleteSeries}
    />
  );
}

function TaskEditorDialogInner({
  task,
  timeFormat,
  moveCompletedSubtasksToBottom,
  onClose,
  onSave,
  onDelete,
  onDeleteSeries,
}: {
  task: Task;
  timeFormat: TimeFormat;
  moveCompletedSubtasksToBottom: boolean;
  onClose: () => void;
  onSave: (taskId: string, patch: Partial<Task>) => void;
  onDelete: (taskId: string) => void;
  onDeleteSeries?: (taskId: string) => void;
}) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [previewMarkdown, setPreviewMarkdown] = useState(false);
  const [date, setDate] = useState(task.date ?? "");
  const [startTime, setStartTime] = useState(task.startTime ?? "");
  const [endTime, setEndTime] = useState(task.endTime ?? "");
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [color, setColor] = useState(task.color ?? "");
  const [frequency, setFrequency] = useState<RecurrenceFrequency | "none">(
    task.recurringRule?.frequency ?? "none",
  );
  const [interval, setInterval] = useState(
    String(task.recurringRule?.interval ?? 1),
  );
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>(
    task.recurringRule?.daysOfWeek ?? [1, 2, 3, 4, 5],
  );
  const [endDate, setEndDate] = useState(task.recurringRule?.endDate ?? "");
  const [subtasks, setSubtasks] = useState<Subtask[]>(task.subtasks);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");

  const handleAddSubtask = () => {
    const trimmed = newSubtaskTitle.trim();
    if (!trimmed) return;
    const nowIso = new Date().toISOString();
    const next: Subtask = {
      id:
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `sub-${Date.now()}`,
      title: trimmed,
      completed: false,
      position: subtasks.length,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setSubtasks((prev) => [...prev, next]);
    setNewSubtaskTitle("");
  };

  const handleToggleSubtask = (subId: string) => {
    const nowIso = new Date().toISOString();
    setSubtasks((prev) =>
      prev.map((sub) =>
        sub.id === subId
          ? { ...sub, completed: !sub.completed, updatedAt: nowIso }
          : sub,
      ),
    );
  };

  const handleDeleteSubtask = (subId: string) => {
    setSubtasks((prev) => prev.filter((sub) => sub.id !== subId));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    onSave(task.id, {
      title: trimmedTitle,
      description,
      date: date || null,
      startTime: startTime || null,
      endTime: endTime || null,
      priority,
      color: color.trim() || null,
      recurringRule:
        frequency === "none"
          ? null
          : {
              frequency,
              interval: Math.max(1, Number.parseInt(interval, 10) || 1),
              ...(frequency === "weekdays" ? { daysOfWeek } : {}),
              endDate: endDate || null,
            },
      subtasks,
    });
    onClose();
  };

  return (
    <Dialog open onClose={onClose} title="Edit Task">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Title
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Date
            </label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Start Time {timeFormat === "24h" ? "(24h)" : ""}
            </label>
            {timeFormat === "24h" ? (
              <Input
                type="text"
                inputMode="numeric"
                maxLength={5}
                pattern="^([01]\d|2[0-3]):[0-5]\d$"
                placeholder="HH:mm (e.g. 14:30)"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            ) : (
              <Input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              End Time {timeFormat === "24h" ? "(24h)" : ""}
            </label>
            {timeFormat === "24h" ? (
              <Input
                type="text"
                inputMode="numeric"
                maxLength={5}
                pattern="^([01]\d|2[0-3]):[0-5]\d$"
                placeholder="HH:mm (e.g. 16:00)"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            ) : (
              <Input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="none">None</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Accent Color
            </label>
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <button
                type="button"
                aria-label="No accent color"
                onClick={() => setColor("")}
                className={cn(
                  "h-6 rounded-md border px-2 text-[11px] font-medium transition-colors",
                  !color
                    ? "border-primary bg-accent text-accent-foreground"
                    : "border-border text-muted-foreground hover:bg-accent/50",
                )}
              >
                None
              </button>
              {ACCENT_COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  aria-label={`Accent color ${preset.label}`}
                  onClick={() => setColor(preset.value)}
                  className={cn(
                    "h-6 w-6 rounded-full border-2 transition-transform",
                    color === preset.value
                      ? "scale-110 border-foreground"
                      : "border-transparent hover:scale-105",
                  )}
                  style={{ backgroundColor: preset.value }}
                />
              ))}
              <input
                type="color"
                aria-label="Custom accent color"
                value={color || "#3b82f6"}
                onChange={(e) => setColor(e.target.value)}
                className="h-6 w-7 cursor-pointer rounded border border-input bg-background p-0.5"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Recurrence
            </label>
            <select
              value={frequency}
              onChange={(e) =>
                setFrequency(e.target.value as RecurrenceFrequency | "none")
              }
              className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="none">Does not repeat</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="weekdays">Weekdays (Mon–Fri)</option>
              <option value="custom">Custom interval (days)</option>
            </select>
          </div>
          {frequency !== "none" && frequency !== "weekdays" ? (
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Repeat Every (interval)
              </label>
              <Input
                type="number"
                min={1}
                max={365}
                value={interval}
                onChange={(e) => setInterval(e.target.value)}
              />
            </div>
          ) : null}
          {frequency !== "none" ? (
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                End Date (optional)
              </label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          ) : null}
        </div>

        {frequency === "weekdays" ? (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Selected Weekdays
            </label>
            <div className="flex flex-wrap gap-1.5">
              {WEEKDAY_OPTIONS.map((day) => {
                const selected = daysOfWeek.includes(day.value);
                return (
                  <button
                    key={day.value}
                    type="button"
                    onClick={() =>
                      setDaysOfWeek((prev) =>
                        prev.includes(day.value)
                          ? prev.length > 1
                            ? prev.filter((d) => d !== day.value)
                            : prev
                          : [...prev, day.value].sort((a, b) => a - b),
                      )
                    }
                    className={cn(
                      "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-muted-foreground hover:bg-accent",
                    )}
                  >
                    {day.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-xs font-medium text-muted-foreground">
              Notes (Markdown)
            </label>
            <button
              type="button"
              onClick={() => setPreviewMarkdown((v) => !v)}
              className="text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
            >
              {previewMarkdown ? "Edit" : "Preview"}
            </button>
          </div>
          {previewMarkdown ? (
            <div className="taskry-markdown min-h-[96px] rounded-md border border-border bg-muted/30 p-3">
              {description.trim() ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {description}
                </ReactMarkdown>
              ) : (
                <p className="text-muted-foreground">Nothing to preview.</p>
              )}
            </div>
          ) : (
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write notes in Markdown..."
            />
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Subtasks ({subtasks.filter((s) => s.completed).length}/{subtasks.length})
          </label>
          <div className="space-y-1.5">
            {sortSubtasksWithCompletedLast(
              subtasks,
              moveCompletedSubtasksToBottom,
            ).map((sub) => (
              <div
                key={sub.id}
                className="flex items-center gap-2 rounded-md border border-border px-2.5 py-1.5"
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={sub.completed}
                  onClick={() => handleToggleSubtask(sub.id)}
                  className={cn(
                    "flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border",
                    sub.completed
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-muted-foreground/50",
                  )}
                >
                  {sub.completed ? <Check className="h-3 w-3" /> : null}
                </button>
                <span
                  className={cn(
                    "flex-1 text-sm",
                    sub.completed && "line-through text-muted-foreground",
                  )}
                >
                  {sub.title}
                </span>
                <button
                  type="button"
                  aria-label={`Delete subtask ${sub.title}`}
                  onClick={() => handleDeleteSubtask(sub.id)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <Input
              placeholder="Add subtask..."
              value={newSubtaskTitle}
              onChange={(e) => setNewSubtaskTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddSubtask();
                }
              }}
            />
            <Button type="button" variant="outline" onClick={handleAddSubtask}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => {
                onDelete(task.id);
                onClose();
              }}
            >
              Delete Task
            </Button>
            {task.recurringRule && onDeleteSeries ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="border-destructive/40 text-destructive hover:bg-destructive/10"
                onClick={() => {
                  onDeleteSeries(task.id);
                  onClose();
                }}
              >
                Delete Series
              </Button>
            ) : null}
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}
