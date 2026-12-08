"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, CheckCircle2, ChevronLeft, ChevronRight, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  addDaysIso,
  formatIsoDate,
  getTodayIsoDate,
  parseIsoDate,
  resolveWeekStartDay,
} from "@/lib/utils/dates";
import type { Task, WeekStartOption } from "@/types/taskry";

interface HeaderCalendarPopoverProps {
  tasks: Task[];
  selectedDate: string;
  weekStartsOn: WeekStartOption;
  onSelectDate: (dateIso: string) => void;
}

const WEEKDAY_LABELS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Interactive month calendar popover with per-date pending/completed task indicators. */
export function HeaderCalendarPopover({
  tasks,
  selectedDate,
  weekStartsOn,
  onSelectDate,
}: HeaderCalendarPopoverProps) {
  const [open, setOpen] = useState(false);
  const [viewMonthDate, setViewMonthDate] = useState<Date>(() => {
    const base = parseIsoDate(selectedDate);
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const [previewDate, setPreviewDate] = useState<string>(selectedDate);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const todayIso = getTodayIsoDate();
  const startDay = resolveWeekStartDay(weekStartsOn);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      window.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, { pending: Task[]; completed: Task[] }>();
    for (const task of tasks) {
      if (!task.date) continue;
      const bucket = map.get(task.date) ?? { pending: [], completed: [] };
      if (task.completed) {
        bucket.completed.push(task);
      } else {
        bucket.pending.push(task);
      }
      map.set(task.date, bucket);
    }
    return map;
  }, [tasks]);

  const weekdayHeaders = useMemo(
    () =>
      Array.from(
        { length: 7 },
        (_, index) => WEEKDAY_LABELS_SHORT[(startDay + index) % 7],
      ),
    [startDay],
  );

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(
      viewMonthDate.getFullYear(),
      viewMonthDate.getMonth(),
      1,
    );
    const firstIso = formatIsoDate(firstOfMonth);
    const offset = (firstOfMonth.getDay() - startDay + 7) % 7;
    const gridStartIso = addDaysIso(firstIso, -offset);

    return Array.from({ length: 42 }, (_, index) => {
      const iso = addDaysIso(gridStartIso, index);
      const parsed = parseIsoDate(iso);
      return {
        iso,
        dayNumber: parsed.getDate(),
        inCurrentMonth:
          parsed.getMonth() === viewMonthDate.getMonth() &&
          parsed.getFullYear() === viewMonthDate.getFullYear(),
      };
    });
  }, [viewMonthDate, startDay]);

  const monthTitle = viewMonthDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const handleToggleOpen = () => {
    if (!open) {
      const base = parseIsoDate(selectedDate);
      setViewMonthDate(new Date(base.getFullYear(), base.getMonth(), 1));
      setPreviewDate(selectedDate);
    }
    setOpen((prev) => !prev);
  };

  const handlePickDate = (dateIso: string) => {
    setPreviewDate(dateIso);
    onSelectDate(dateIso);
    setOpen(false);
  };

  const previewBucket = tasksByDate.get(previewDate) ?? {
    pending: [],
    completed: [],
  };
  const previewTasks = [...previewBucket.pending, ...previewBucket.completed];
  const previewLabel = parseIsoDate(previewDate).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <div ref={containerRef} className="relative shrink-0">
      <Button
        type="button"
        variant={open ? "secondary" : "outline"}
        size="icon"
        aria-label="Open calendar"
        aria-expanded={open}
        onClick={handleToggleOpen}
      >
        <Calendar className="h-4 w-4" />
      </Button>

      {open ? (
        <div
          role="dialog"
          aria-label="Calendar date picker"
          className="fixed inset-x-4 top-28 z-50 mx-auto max-w-xs rounded-lg border border-border bg-popover p-3 text-popover-foreground shadow-xl sm:absolute sm:inset-x-auto sm:top-full sm:left-0 sm:mt-2 sm:w-80"
        >
          <div className="mb-2 flex items-center justify-between gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Previous month"
              onClick={() =>
                setViewMonthDate(
                  (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1),
                )
              }
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold">{monthTitle}</span>
              <button
                type="button"
                onClick={() => {
                  const now = parseIsoDate(todayIso);
                  setViewMonthDate(new Date(now.getFullYear(), now.getMonth(), 1));
                  setPreviewDate(todayIso);
                }}
                className="rounded border border-border px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                Today
              </button>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Next month"
              onClick={() =>
                setViewMonthDate(
                  (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1),
                )
              }
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-medium text-muted-foreground">
            {weekdayHeaders.map((day) => (
              <div key={day} className="py-1">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5">
            {calendarCells.map((cell) => {
              const bucket = tasksByDate.get(cell.iso);
              const pendingCount = bucket?.pending.length ?? 0;
              const completedCount = bucket?.completed.length ?? 0;
              const isSelected = cell.iso === selectedDate;
              const isPreview = cell.iso === previewDate;
              const isToday = cell.iso === todayIso;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onMouseEnter={() => setPreviewDate(cell.iso)}
                  onFocus={() => setPreviewDate(cell.iso)}
                  onClick={() => handlePickDate(cell.iso)}
                  aria-label={`${cell.iso}: ${pendingCount} pending, ${completedCount} completed`}
                  className={cn(
                    "flex h-9 flex-col items-center justify-center rounded-md text-xs transition-colors",
                    !cell.inCurrentMonth && "text-muted-foreground/45",
                    isPreview && !isSelected && "bg-accent/70",
                    isSelected && "bg-primary text-primary-foreground font-semibold",
                    isToday && !isSelected && "ring-1 ring-primary font-semibold",
                    !isSelected && "hover:bg-accent",
                  )}
                >
                  <span className="leading-none">{cell.dayNumber}</span>
                  <span className="mt-1 flex h-1.5 items-center gap-0.5">
                    {pendingCount > 0 ? (
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          isSelected ? "bg-amber-300" : "bg-amber-500",
                        )}
                      />
                    ) : null}
                    {completedCount > 0 ? (
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          isSelected ? "bg-emerald-300" : "bg-emerald-500",
                        )}
                      />
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-2.5 border-t border-border pt-2">
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-foreground">{previewLabel}</span>
              <span className="text-muted-foreground">
                {previewBucket.pending.length} pending ·{" "}
                {previewBucket.completed.length} done
              </span>
            </div>

            {previewTasks.length === 0 ? (
              <p className="text-[11px] text-muted-foreground">
                No tasks on this date.
              </p>
            ) : (
              <ul className="max-h-24 space-y-1 overflow-y-auto pr-0.5">
                {previewTasks.slice(0, 4).map((task) => (
                  <li
                    key={task.id}
                    className="flex items-center gap-1.5 text-[11px]"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-500" />
                    ) : (
                      <Circle className="h-3 w-3 shrink-0 text-amber-500" />
                    )}
                    <span
                      className={cn(
                        "truncate",
                        task.completed && "line-through text-muted-foreground",
                      )}
                    >
                      {task.title}
                    </span>
                  </li>
                ))}
                {previewTasks.length > 4 ? (
                  <li className="text-[10px] text-muted-foreground">
                    +{previewTasks.length - 4} more tasks
                  </li>
                ) : null}
              </ul>
            )}

            <div className="mt-2 flex items-center gap-3 border-t border-border/60 pt-1.5 text-[10px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Pending
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Completed
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
