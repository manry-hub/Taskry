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
  TaskList,
  TaskPriority,
} from "@/types/taskry";

interface TaskEditorDialogProps {
  task: Task | null;
  lists: TaskList[];
  moveCompletedSubtasksToBottom?: boolean;
  onClose: () => void;
  onSave: (taskId: string, patch: Partial<Task>) => void;
  onDelete: (taskId: string) => void;
}

/** Modal editor for full task details, Markdown notes, recurrence, and subtasks. */
export function TaskEditorDialog({
  task,
  lists,
  moveCompletedSubtasksToBottom = true,
  onClose,
  onSave,
  onDelete,
}: TaskEditorDialogProps) {
  if (!task) return null;

  return (
    <TaskEditorDialogInner
      key={task.id}
      task={task}
      lists={lists}
      moveCompletedSubtasksToBottom={moveCompletedSubtasksToBottom}
      onClose={onClose}
      onSave={onSave}
      onDelete={onDelete}
    />
  );
}

function TaskEditorDialogInner({
  task,
  lists,
  moveCompletedSubtasksToBottom,
  onClose,
  onSave,
  onDelete,
}: {
  task: Task;
  lists: TaskList[];
  moveCompletedSubtasksToBottom: boolean;
  onClose: () => void;
  onSave: (taskId: string, patch: Partial<Task>) => void;
  onDelete: (taskId: string) => void;
}) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [previewMarkdown, setPreviewMarkdown] = useState(false);
  const [date, setDate] = useState(task.date ?? "");
  const [startTime, setStartTime] = useState(task.startTime ?? "");
  const [endTime, setEndTime] = useState(task.endTime ?? "");
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [listId, setListId] = useState(task.listId ?? "");
  const [color, setColor] = useState(task.color ?? "");
  const [frequency, setFrequency] = useState<RecurrenceFrequency | "none">(
    task.recurringRule?.frequency ?? "none",
  );
  const [interval, setInterval] = useState(
    String(task.recurringRule?.interval ?? 1),
  );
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
      listId: listId || null,
      color: color.trim() || null,
      recurringRule:
        frequency === "none"
          ? null
          : {
              frequency,
              interval: Math.max(1, Number.parseInt(interval, 10) || 1),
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
              Start Time
            </label>
            <Input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              End Time
            </label>
            <Input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
              List
            </label>
            <select
              value={listId}
              onChange={(e) => setListId(e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">No list</option>
              {lists.map((list) => (
                <option key={list.id} value={list.id}>
                  {list.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Accent Color
            </label>
            <Input
              type="text"
              placeholder="#3b82f6"
              value={color}
              onChange={(e) => setColor(e.target.value)}
            />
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
            <div className="prose prose-sm dark:prose-invert min-h-[96px] max-w-none rounded-md border border-border bg-muted/30 p-3 text-sm">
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

        <div className="flex items-center justify-between border-t border-border pt-3">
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
