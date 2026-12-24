"use client";

import { useState } from "react";
import {
  ArrowRightLeft,
  CalendarClock,
  CheckCircle2,
  History,
  ListChecks,
  Pencil,
  PlusCircle,
  RotateCcw,
  Trash2,
} from "lucide-react";
import {
  formatActivityTimestamp,
  getDisplayActivityLog,
} from "@/lib/utils/task-activity";
import { cn } from "@/lib/utils";
import type { Task, TaskActivityAction, TimeFormat } from "@/types/taskry";

const INITIAL_VISIBLE_COUNT = 5;

function getActionMeta(action: TaskActivityAction) {
  switch (action) {
    case "created":
      return { Icon: PlusCircle, className: "text-emerald-600 dark:text-emerald-400" };
    case "completed":
    case "subtask_completed":
      return { Icon: CheckCircle2, className: "text-emerald-600 dark:text-emerald-400" };
    case "reopened":
    case "subtask_reopened":
      return { Icon: RotateCcw, className: "text-amber-600 dark:text-amber-400" };
    case "moved":
      return { Icon: ArrowRightLeft, className: "text-blue-600 dark:text-blue-400" };
    case "auto_moved":
      return { Icon: CalendarClock, className: "text-blue-600 dark:text-blue-400" };
    case "subtask_added":
      return { Icon: ListChecks, className: "text-muted-foreground" };
    case "subtask_deleted":
      return { Icon: Trash2, className: "text-destructive" };
    case "updated":
    default:
      return { Icon: Pencil, className: "text-muted-foreground" };
  }
}

interface TaskActivityLogProps {
  task: Pick<Task, "id" | "activityLog" | "createdAt" | "updatedAt">;
  timeFormat?: TimeFormat;
}

/** Read-only timeline showing recent activity for a single task inside TaskEditorDialog. */
export function TaskActivityLog({
  task,
  timeFormat = "24h",
}: TaskActivityLogProps) {
  const [expanded, setExpanded] = useState(false);
  const entries = getDisplayActivityLog(task);
  const hasMore = entries.length > INITIAL_VISIBLE_COUNT;
  const visibleEntries = expanded
    ? entries
    : entries.slice(0, INITIAL_VISIBLE_COUNT);

  return (
    <section
      aria-label="Activity Log"
      className="border-t border-border pt-3"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <History className="h-3.5 w-3.5 shrink-0" />
          <span>Activity Log</span>
          <span className="tabular-nums text-muted-foreground/70">
            ({entries.length})
          </span>
        </div>
        {hasMore ? (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="text-xs font-medium text-muted-foreground underline-offset-2 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {expanded ? "Show less" : `Show all (${entries.length})`}
          </button>
        ) : null}
      </div>

      <ol className="space-y-2">
        {visibleEntries.map((entry) => {
          const { Icon, className } = getActionMeta(entry.action);
          return (
            <li
              key={entry.id}
              className="flex items-start gap-2 rounded-md border border-border/60 bg-muted/25 px-2.5 py-1.5"
            >
              <Icon className={cn("mt-0.5 h-3.5 w-3.5 shrink-0", className)} />
              <div className="min-w-0 flex-1">
                <p className="break-words text-xs leading-snug text-foreground">
                  {entry.message}
                </p>
                <time
                  dateTime={entry.at}
                  className="mt-0.5 block text-[11px] tabular-nums text-muted-foreground"
                >
                  {formatActivityTimestamp(entry.at, timeFormat)}
                </time>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
