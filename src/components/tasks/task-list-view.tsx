"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { TaskCard } from "@/components/tasks/task-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { getTodayIsoDate } from "@/lib/utils/dates";
import { sortTasksWithCompletedLast } from "@/lib/utils/settings-effects";
import type { Task, TaskList, TimeFormat } from "@/types/taskry";

interface TaskListViewProps {
  title: string;
  tasks: Task[];
  lists: TaskList[];
  defaultListId?: string | null;
  listColumns?: number;
  moveCompletedToBottom?: boolean;
  timeFormat?: TimeFormat;
  onCreateTask: (input: {
    title: string;
    date?: string | null;
    listId?: string | null;
  }) => void;
  onToggleComplete: (taskId: string) => void;
  onEditTask: (task: Task) => void;
  onDuplicateTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
}

/** Focused list view for Today, Upcoming, All Tasks, Completed, and Custom Lists. */
export function TaskListView({
  title,
  tasks,
  lists,
  defaultListId = null,
  listColumns = 1,
  moveCompletedToBottom = true,
  timeFormat = "24h",
  onCreateTask,
  onToggleComplete,
  onEditTask,
  onDuplicateTask,
  onDeleteTask,
}: TaskListViewProps) {
  const [draftTitle, setDraftTitle] = useState("");
  const listMap = new Map(lists.map((l) => [l.id, l]));
  const orderedTasks = sortTasksWithCompletedLast(tasks, moveCompletedToBottom);
  const gridColMap: Record<number, string> = {
    1: "md:grid-cols-1",
    2: "md:grid-cols-2",
    3: "md:grid-cols-3",
    4: "md:grid-cols-4",
  };
  const gridColsClass = gridColMap[listColumns] ?? "md:grid-cols-1";

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draftTitle.trim()) return;
    onCreateTask({
      title: draftTitle.trim(),
      date: getTodayIsoDate(),
      listId: defaultListId,
    });
    setDraftTitle("");
  };

  return (
    <div
      className={cn(
        "mx-auto space-y-4",
        listColumns > 1 ? "max-w-6xl" : "max-w-3xl",
      )}
    >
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
        <div className={cn("grid grid-cols-1 gap-2", gridColsClass)}>
          {orderedTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              list={task.listId ? listMap.get(task.listId) : undefined}
              timeFormat={timeFormat}
              onToggleComplete={onToggleComplete}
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
