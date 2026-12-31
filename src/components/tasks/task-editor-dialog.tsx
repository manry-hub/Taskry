"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Link2, X } from "lucide-react";
import { TaskActivityLog } from "@/components/tasks/task-activity-log";
import { TaskRecurrenceFields } from "@/components/tasks/task-recurrence-fields";
import { TaskSubtasksEditor } from "@/components/tasks/task-subtasks-editor";
import { TimePickerField } from "@/components/tasks/time-picker-field";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { sanitizeExternalUrl } from "@/lib/utils/settings-effects";
import { formatShortIsoDate } from "@/lib/utils/task-activity";
import type {
  RecurrenceFrequency,
  Subtask,
  Task,
  TaskPriority,
  TimeFormat,
} from "@/types/taskry";

interface TaskEditorDialogProps {
  task: Task | null;
  timeFormat?: TimeFormat;
  moveCompletedSubtasksToBottom?: boolean;
  variant?: "dialog" | "sidebar";
  onClose: () => void;
  onSave: (taskId: string, patch: Partial<Task>) => void;
  onDelete: (taskId: string) => void;
  onDeleteSeries?: (taskId: string) => void;
}

/** Task editor rendered as a push sidebar on desktop or modal dialog on mobile. */
export function TaskEditorDialog({
  task,
  timeFormat = "24h",
  moveCompletedSubtasksToBottom = true,
  variant = "dialog",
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
      variant={variant}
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
  variant,
  onClose,
  onSave,
  onDelete,
  onDeleteSeries,
}: {
  task: Task;
  timeFormat: TimeFormat;
  moveCompletedSubtasksToBottom: boolean;
  variant: "dialog" | "sidebar";
  onClose: () => void;
  onSave: (taskId: string, patch: Partial<Task>) => void;
  onDelete: (taskId: string) => void;
  onDeleteSeries?: (taskId: string) => void;
}) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [previewMarkdown, setPreviewMarkdown] = useState(false);
  const [date, setDate] = useState(task.startDate ?? task.date ?? "");
  const [taskEndDate, setTaskEndDate] = useState(task.endDate ?? "");
  const [dateError, setDateError] = useState<string | null>(null);
  const [startTime, setStartTime] = useState(task.startTime ?? "");
  const [endTime, setEndTime] = useState(task.endTime ?? "");
  const [link, setLink] = useState(task.link ?? "");
  const [linkError, setLinkError] = useState<string | null>(null);
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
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
  const [autoMoveToToday, setAutoMoveToToday] = useState(
    Boolean(task.autoMoveToToday || task.endDate),
  );
  const [subtasks, setSubtasks] = useState<Subtask[]>(task.subtasks);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");

  const handleAddSubtask = () => {
    const trimmed = newSubtaskTitle.trim();
    if (!trimmed) return;
    const nowIso = new Date().toISOString();
    const maxPos = subtasks.reduce(
      (max, item) => Math.max(max, item.position),
      -1,
    );
    const next: Subtask = {
      id:
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `sub-${Date.now()}`,
      title: trimmed,
      completed: false,
      position: maxPos + 1,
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

  const handleEditSubtask = (subId: string, nextTitle: string) => {
    const trimmed = nextTitle.trim();
    if (!trimmed) return;
    const nowIso = new Date().toISOString();
    setSubtasks((prev) =>
      prev.map((sub) =>
        sub.id === subId && sub.title !== trimmed
          ? { ...sub, title: trimmed, updatedAt: nowIso }
          : sub,
      ),
    );
  };

  const handleReorderSubtasks = (nextSubtasks: Subtask[]) => {
    setSubtasks(nextSubtasks);
  };

  const handleDeleteSubtask = (subId: string) => {
    setSubtasks((prev) =>
      prev
        .filter((sub) => sub.id !== subId)
        .map((sub, index) =>
          sub.position === index ? sub : { ...sub, position: index },
        ),
    );
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    const normalizedLink = link.trim() ? sanitizeExternalUrl(link) : null;
    if (link.trim() && !normalizedLink) {
      setLinkError("Enter a valid http:// or https:// URL.");
      return;
    }

    if (date && taskEndDate && taskEndDate < date) {
      setDateError("End date must be on or after start date.");
      return;
    }

    const normalizedEndDate =
      taskEndDate && (!date || taskEndDate > date) ? taskEndDate : null;

    onSave(task.id, {
      title: trimmedTitle,
      description,
      startDate: date || null,
      endDate: normalizedEndDate,
      startTime: startTime || null,
      endTime: endTime || null,
      link: normalizedLink,
      priority,
      autoMoveToToday: Boolean(normalizedEndDate) || autoMoveToToday,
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

  const formContent = (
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

      <div className="space-y-1">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="task-start-date"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              Start Date
            </label>
            <Input
              id="task-start-date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (dateError) setDateError(null);
              }}
              className="scheme-light dark:scheme-dark [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-100"
            />
          </div>
          <div>
            <label
              htmlFor="task-end-date"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              End Date
            </label>
            <Input
              id="task-end-date"
              type="date"
              min={date || undefined}
              value={taskEndDate}
              onChange={(e) => {
                const next = e.target.value;
                setTaskEndDate(next);
                if (next) {
                  setAutoMoveToToday(true);
                }
                if (dateError) setDateError(null);
              }}
              className="scheme-light dark:scheme-dark [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-100"
            />
          </div>
        </div>
        {dateError ? (
          <p className="text-xs text-destructive">{dateError}</p>
        ) : null}
        {task.date && (task.startDate ?? task.date) !== task.date ? (
          <p className="text-[11px] text-muted-foreground">
            Currently on board: {formatShortIsoDate(task.date)}
            {task.autoMoveToToday || task.endDate ? " (auto-moved)" : ""}
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TimePickerField
          id="task-start-time"
          label="Start Time"
          value={startTime}
          timeFormat={timeFormat}
          onChange={setStartTime}
        />
        <TimePickerField
          id="task-end-time"
          label="End Time"
          value={endTime}
          timeFormat={timeFormat}
          onChange={setEndTime}
        />
      </div>

      <div>
        <label
          htmlFor="task-priority-select"
          className="mb-1 block text-xs font-medium text-muted-foreground"
        >
          Priority
        </label>
        <select
          id="task-priority-select"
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

        <TaskRecurrenceFields
          frequency={frequency}
          interval={interval}
          endDate={endDate}
          daysOfWeek={daysOfWeek}
          autoMoveToToday={autoMoveToToday}
          autoMoveLockedByEndDate={Boolean(
            taskEndDate && (!date || taskEndDate > date),
          )}
          onFrequencyChange={setFrequency}
          onIntervalChange={setInterval}
          onEndDateChange={setEndDate}
          onDaysOfWeekChange={setDaysOfWeek}
          onAutoMoveToTodayChange={setAutoMoveToToday}
        />

      <div>
        <label
          htmlFor="task-link-input"
          className="mb-1 block text-xs font-medium text-muted-foreground"
        >
          Link (optional)
        </label>
        <div className="relative flex items-center">
          <Link2 className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            id="task-link-input"
            type="text"
            placeholder="https://..."
            value={link}
            onChange={(e) => {
              setLink(e.target.value);
              if (linkError) setLinkError(null);
            }}
            className="pl-8"
          />
        </div>
        {linkError ? (
          <p className="mt-1 text-xs text-destructive">{linkError}</p>
        ) : null}
      </div>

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

        <TaskSubtasksEditor
          subtasks={subtasks}
          newSubtaskTitle={newSubtaskTitle}
          moveCompletedSubtasksToBottom={moveCompletedSubtasksToBottom}
          onNewSubtaskTitleChange={setNewSubtaskTitle}
          onAddSubtask={handleAddSubtask}
          onToggleSubtask={handleToggleSubtask}
          onEditSubtask={handleEditSubtask}
          onReorderSubtasks={handleReorderSubtasks}
          onDeleteSubtask={handleDeleteSubtask}
        />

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

        <TaskActivityLog task={task} timeFormat={timeFormat} />
      </form>
  );

  if (variant === "sidebar") {
    return (
      <aside
        aria-label="Edit Task"
        className="hidden h-full w-96 shrink-0 flex-col border-l border-border bg-card md:flex xl:w-[420px]"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold">Edit Task</h2>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close edit sidebar"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4 pb-20">
          {formContent}
        </div>
      </aside>
    );
  }

  return (
    <div className="md:hidden">
      <Dialog open onClose={onClose} title="Edit Task">
        {formContent}
      </Dialog>
    </div>
  );
}
