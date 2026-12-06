"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { TaskCard } from "@/components/tasks/task-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getTodayIsoDate } from "@/lib/utils/dates";
import { sortTasksWithCompletedLast } from "@/lib/utils/settings-effects";
import type { Task, TimeFormat } from "@/types/taskry";

interface TaskListViewProps {
  title: string;
  tasks: Task[];
  moveCompletedToBottom?: boolean;
  moveCompletedSubtasksToBottom?: boolean;
  showSubtasks?: boolean;
  timeFormat?: TimeFormat;
  onCreateTask: (input: { title: string; date?: string | null }) => void;
  onToggleComplete: (taskId: string) => void;
  onToggleSubtask?: (taskId: string, subtaskId: string) => void;
  onEditTask: (task: Task) => void;
  onDuplicateTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
}

/** Focused task view (e.g., Today). */
export function TaskListView({
  title,
  tasks,
  moveCompletedToBottom = true,
  moveCompletedSubtasksToBottom = true,
  showSubtasks = false,
  timeFormat = "24h",
  onCreateTask,
  onToggleComplete,
  onToggleSubtask,
  onEditTask,
  onDuplicateTask,
  onDeleteTask,
}: TaskListViewProps) {
  const [draftTitle, setDraftTitle] = useState("");
  const orderedTasks = sortTasksWithCompletedLast(tasks, moveCompletedToBottom);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draftTitle.trim()) return;
    onCreateTask({
      title: draftTitle.trim(),
      date: getTodayIsoDate(),
    });
    setDraftTitle("");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{title}</h2>
        <span className="text-xs text-muted-foreground">
          {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          value={draftTitle}
          onChange={(e) => setDraftTitle(e.target.value)}
          placeholder={`Add task to ${title}...`}
        />
        <Button type="submit">
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </form>

      {orderedTasks.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          No matching tasks in {title}.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2">
          {orderedTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              timeFormat={timeFormat}
              showSubtasks={showSubtasks}
              moveCompletedSubtasksToBottom={moveCompletedSubtasksToBottom}
              onToggleComplete={onToggleComplete}
              onToggleSubtask={onToggleSubtask}
              onEdit={onEditTask}
              onDuplicate={onDuplicateTask}
              onDelete={onDeleteTask}
            />
          ))}
        </div>
      )}
    </div>
  );
}
