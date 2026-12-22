"use client";

import { useMemo } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { formatDayHeader } from "@/lib/utils/dates";
import {
  filterTasksByStats,
  type ProductivityStats,
  type TaskStatsFilter,
} from "@/lib/utils/overview";
import type { Task } from "@/types/taskry";

interface StatsTasksDialogProps {
  openFilter: TaskStatsFilter | null;
  onChangeFilter: (filter: TaskStatsFilter) => void;
  onClose: () => void;
  tasks: Task[];
  stats: ProductivityStats;
  todayIso: string;
  onSelectTask: (task: Task) => void;
  onToggleComplete: (taskId: string) => void;
}

const FILTER_META: Record<
  TaskStatsFilter,
  { label: string; description: string; emptyMessage: string }
> = {
  total: {
    label: "Total",
    description: "All tasks across every date, including unscheduled items.",
    emptyMessage: "No tasks yet.",
  },
  completed: {
    label: "Done",
    description: "All completed tasks across every date.",
    emptyMessage: "No completed tasks yet.",
  },
  pending: {
    label: "Pending",
    description: "All incomplete tasks across every date.",
    emptyMessage: "No pending tasks. Everything is done!",
  },
  overdue: {
    label: "Overdue",
    description: "Incomplete tasks scheduled before today.",
    emptyMessage: "No overdue tasks. You're all caught up!",
  },
};

const FILTER_ORDER: TaskStatsFilter[] = [
  "total",
  "completed",
  "pending",
  "overdue",
];

/** Modal dialog listing tasks grouped by the clickable header productivity stats. */
export function StatsTasksDialog({
  openFilter,
  onChangeFilter,
  onClose,
  tasks,
  stats,
  todayIso,
  onSelectTask,
  onToggleComplete,
}: StatsTasksDialogProps) {
  const activeFilter: TaskStatsFilter = openFilter ?? "total";
  const meta = FILTER_META[activeFilter];

  const counts: Record<TaskStatsFilter, number> = {
    total: stats.total,
    completed: stats.completed,
    pending: stats.pending,
    overdue: stats.overdue,
  };

  const filteredTasks = useMemo(
    () =>
      openFilter ? filterTasksByStats(tasks, openFilter, todayIso) : [],
    [openFilter, tasks, todayIso],
  );

  return (
    <Dialog
      open={openFilter !== null}
      onClose={onClose}
      title={`${meta.label} Tasks (${counts[activeFilter]})`}
      description={meta.description}
    >
      <div className="space-y-4">
        <div
          role="tablist"
          aria-label="Filter tasks by status"
          className="flex flex-wrap gap-1.5"
        >
          {FILTER_ORDER.map((filter) => {
            const isActive = activeFilter === filter;
            const isOverdueWithItems =
              filter === "overdue" && counts.overdue > 0;
            return (
              <button
                key={filter}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onChangeFilter(filter)}
                className={cn(
                  "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? isOverdueWithItems
                      ? "border-destructive/40 bg-destructive/15 text-destructive"
                      : "border-primary/40 bg-primary text-primary-foreground"
                    : isOverdueWithItems
                      ? "border-destructive/30 text-destructive hover:bg-destructive/10"
                      : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                {FILTER_META[filter].label}: {counts[filter]}
              </button>
            );
          })}
        </div>

        <div className="max-h-[55vh] space-y-1.5 overflow-y-auto pr-1">
          {filteredTasks.length === 0 ? (
            <p className="rounded-md border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
              {meta.emptyMessage}
            </p>
          ) : (
            filteredTasks.map((task) => {
              const dateInfo = task.date ? formatDayHeader(task.date) : null;
              const isOverdue =
                !task.completed && Boolean(task.date && task.date < todayIso);
              const doneSubtasks = task.subtasks.filter(
                (s) => s.completed,
              ).length;

              return (
                <div
                  key={task.id}
                  className="flex items-start gap-2 rounded-md border border-border bg-background/60 px-2.5 py-2 transition-colors hover:bg-accent/50"
                >
                  <button
                    type="button"
                    aria-label={
                      task.completed
                        ? `Mark "${task.title}" as incomplete`
                        : `Mark "${task.title}" as complete`
                    }
                    onClick={() => onToggleComplete(task.id)}
                    className="mt-0.5 shrink-0 rounded-full p-0.5 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Circle className="h-4 w-4 text-amber-500" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectTask(task)}
                    className="flex min-w-0 flex-1 items-start justify-between gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p
                        className={cn(
                          "truncate text-sm font-medium",
                          task.completed &&
                            "text-muted-foreground line-through",
                        )}
                      >
                        {task.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {task.priority !== "none" ? (
                          <Badge
                            variant={
                              task.priority === "high"
                                ? "destructive"
                                : "muted"
                            }
                            className="capitalize"
                          >
                            {task.priority}
                          </Badge>
                        ) : null}
                        {task.subtasks.length > 0 ? (
                          <span className="text-[11px] text-muted-foreground">
                            {doneSubtasks}/{task.subtasks.length} subtasks
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <span
                      className={cn(
                        "shrink-0 pt-0.5 text-[11px] font-medium",
                        isOverdue
                          ? "text-destructive"
                          : "text-muted-foreground",
                      )}
                    >
                      {dateInfo
                        ? `${dateInfo.monthShort} ${dateInfo.dayNumber}`
                        : "Unscheduled"}
                    </span>
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </Dialog>
  );
}
