"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Check,
  Clock,
  Copy,
  GripVertical,
  Repeat,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatTaskTime } from "@/lib/utils/settings-effects";
import type { Task, TaskList, TimeFormat } from "@/types/taskry";

interface TaskCardProps {
  task: Task;
  list?: TaskList;
  timeFormat?: TimeFormat;
  sortable?: boolean;
  onToggleComplete: (taskId: string) => void;
  onEdit: (task: Task) => void;
  onDuplicate: (taskId: string) => void;
  onDelete: (taskId: string) => void;
}

const PRIORITY_STYLES: Record<Task["priority"], string> = {
  none: "",
  low: "border-border text-muted-foreground",
  medium: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  high: "border-destructive/40 bg-destructive/10 text-destructive",
};

/** Compact task card used in both weekly planner columns and list views. */
export function TaskCard({
  task,
  list,
  timeFormat = "24h",
  sortable = false,
  onToggleComplete,
  onEdit,
  onDuplicate,
  onDelete,
}: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    disabled: !sortable,
    data: { task },
  });

  const style = sortable
    ? {
        transform: CSS.Transform.toString(transform),
        transition,
      }
    : undefined;

  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;
  const accentColor = task.color ?? list?.color ?? null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group relative rounded-md border border-border bg-card p-2.5 text-card-foreground transition-colors hover:border-foreground/25",
        isDragging && "z-20 opacity-75 shadow-md",
        task.completed && "opacity-65",
      )}
    >
      {accentColor ? (
        <span
          aria-hidden="true"
          className="absolute inset-y-2 left-0 w-1 rounded-r-full"
          style={{ backgroundColor: accentColor }}
        />
      ) : null}

      <div className={cn("flex flex-col gap-1.5", accentColor && "pl-1.5")}>
        <div className="flex items-start gap-2">
          {sortable ? (
            <button
              type="button"
              aria-label={`Drag ${task.title}`}
              className="mt-0.5 shrink-0 cursor-grab touch-none text-muted-foreground/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
              {...attributes}
              {...listeners}
            >
              <GripVertical className="h-3.5 w-3.5" />
            </button>
          ) : null}

          <button
            type="button"
            role="checkbox"
            aria-checked={task.completed}
            aria-label={`Mark ${task.title} as ${task.completed ? "incomplete" : "complete"}`}
            onClick={() => onToggleComplete(task.id)}
            className={cn(
              "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              task.completed
                ? "border-primary bg-primary text-primary-foreground"
                : "border-muted-foreground/50 hover:border-primary",
            )}
          >
            {task.completed ? <Check className="h-3 w-3" /> : null}
          </button>

          <button
            type="button"
            onClick={() => onEdit(task)}
            className={cn(
              "min-w-0 flex-1 text-left text-sm font-medium leading-snug break-words focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              task.completed && "line-through text-muted-foreground",
            )}
          >
            {task.title}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-1.5 pl-6">
          <div className="flex flex-wrap items-center gap-1.5">
            {task.priority !== "none" ? (
              <Badge className={PRIORITY_STYLES[task.priority]}>
                {task.priority}
              </Badge>
            ) : null}

            {task.startTime ? (
              <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                <Clock className="h-3 w-3" />
                {formatTaskTime(task.startTime, timeFormat)}
                {task.endTime ? `–${formatTaskTime(task.endTime, timeFormat)}` : ""}
              </span>
            ) : null}

            {task.subtasks.length > 0 ? (
              <span className="text-[11px] text-muted-foreground">
                {completedSubtasks}/{task.subtasks.length}
              </span>
            ) : null}

            {task.recurringRule ? (
              <span
                className="inline-flex items-center gap-0.5 text-[11px] text-muted-foreground"
                title={`Repeats ${task.recurringRule.frequency}`}
              >
                <Repeat className="h-3 w-3" />
              </span>
            ) : null}

            {list ? (
              <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: list.color }}
                />
                {list.name}
              </span>
            ) : null}
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            <button
              type="button"
              aria-label={`Duplicate ${task.title}`}
              onClick={() => onDuplicate(task.id)}
              className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label={`Delete ${task.title}`}
              onClick={() => onDelete(task.id)}
              className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
