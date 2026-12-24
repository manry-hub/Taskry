"use client";

import { useEffect, useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  CalendarDays,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Repeat,
  Timer,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatTaskDateRange } from "@/lib/utils/dates";
import {
  formatTaskTime,
  getTaskTimeWindowStatus,
  sanitizeExternalUrl,
  sortSubtasksWithCompletedLast,
} from "@/lib/utils/settings-effects";
import type { Task, TimeFormat } from "@/types/taskry";

interface TaskCardProps {
  task: Task;
  timeFormat?: TimeFormat;
  sortable?: boolean;
  showSubtasks?: boolean;
  moveCompletedSubtasksToBottom?: boolean;
  onToggleComplete: (taskId: string) => void;
  onToggleSubtask?: (taskId: string, subtaskId: string) => void;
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
  timeFormat = "24h",
  sortable = false,
  showSubtasks = false,
  moveCompletedSubtasksToBottom = true,
  onToggleComplete,
  onToggleSubtask,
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

  const hasTimeWindow = Boolean(
    !task.completed && task.startTime && task.endTime,
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!hasTimeWindow) return;
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasTimeWindow]);

  const timeWindowStatus = hasTimeWindow
    ? getTaskTimeWindowStatus(task.date, task.startTime, task.endTime, nowMs)
    : null;

  const style = sortable
    ? {
        transform: CSS.Transform.toString(transform),
        transition,
      }
    : undefined;

  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;
  const accentColor = task.color ?? null;
  const safeLink = sanitizeExternalUrl(task.link);
  const notePreview = task.description.trim();
  const dateRangeLabel = formatTaskDateRange(
    task.startDate ?? task.date,
    task.endDate,
  );
  const formattedStart = formatTaskTime(task.startTime, timeFormat);
  const formattedEnd = formatTaskTime(task.endTime, timeFormat);
  const timeLabel =
    formattedStart && formattedEnd
      ? `${formattedStart}–${formattedEnd}`
      : formattedStart
        ? formattedStart
        : formattedEnd
          ? `Until ${formattedEnd}`
          : null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(sortable ? attributes : {})}
      {...(sortable ? listeners : {})}
      onContextMenu={(event) => {
        if (sortable) {
          event.preventDefault();
        }
      }}
      className={cn(
        "group relative rounded-md border border-border bg-card p-2.5 text-card-foreground transition-colors hover:border-foreground/25",
        sortable &&
          "cursor-grab select-none [-webkit-touch-callout:none] active:cursor-grabbing",
        sortable && (isDragging ? "touch-none" : "touch-pan-y"),
        isDragging && "z-20 opacity-40 shadow-md",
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

        {notePreview ? (
          <p
            className={cn(
              "line-clamp-3 pl-6 text-xs leading-relaxed break-words whitespace-pre-wrap text-muted-foreground",
              task.completed && "line-through",
            )}
          >
            {notePreview}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-1.5 pl-6">
          <div className="flex flex-wrap items-center gap-1.5">
            {task.priority !== "none" ? (
              <Badge className={PRIORITY_STYLES[task.priority]}>
                {task.priority}
              </Badge>
            ) : null}

            {dateRangeLabel ? (
              <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                <CalendarDays className="h-3 w-3" />
                {dateRangeLabel}
              </span>
            ) : null}

            {timeLabel ? (
              <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                <Clock className="h-3 w-3" />
                {timeLabel}
              </span>
            ) : null}

            {timeWindowStatus ? (
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums",
                  timeWindowStatus.status === "active" &&
                    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
                  timeWindowStatus.status === "upcoming" &&
                    "bg-muted text-muted-foreground",
                  timeWindowStatus.status === "ended" &&
                    "bg-destructive/10 text-destructive",
                )}
              >
                <Timer className="h-2.5 w-2.5" />
                {timeWindowStatus.label}
              </span>
            ) : null}

            {safeLink ? (
              <a
                href={safeLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open link for ${task.title}`}
                title={safeLink}
                onClick={(event) => event.stopPropagation()}
                onPointerDown={(event) => event.stopPropagation()}
                onTouchStart={(event) => event.stopPropagation()}
                className="inline-flex items-center gap-0.5 rounded px-1 py-0.5 text-[11px] text-primary hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ExternalLink className="h-3 w-3" />
              </a>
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

        {showSubtasks && task.subtasks.length > 0 ? (
          <div className="mt-1 space-y-1 border-t border-border/60 pt-2 pl-6">
            {sortSubtasksWithCompletedLast(
              task.subtasks,
              moveCompletedSubtasksToBottom,
            ).map((sub) => (
              <div key={sub.id} className="flex items-center gap-2">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={sub.completed}
                  aria-label={`Toggle subtask ${sub.title}`}
                  onClick={() => onToggleSubtask?.(task.id, sub.id)}
                  className={cn(
                    "flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-sm border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    sub.completed
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-muted-foreground/50 hover:border-primary",
                  )}
                >
                  {sub.completed ? <Check className="h-2.5 w-2.5" /> : null}
                </button>
                <span
                  className={cn(
                    "text-xs",
                    sub.completed && "line-through text-muted-foreground",
                  )}
                >
                  {sub.title}
                </span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
