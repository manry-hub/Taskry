"use client";

import type { Dispatch, SetStateAction } from "react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import type { RecurrenceFrequency } from "@/types/taskry";

const WEEKDAY_OPTIONS = [
  { label: "Sun", value: 0 },
  { label: "Mon", value: 1 },
  { label: "Tue", value: 2 },
  { label: "Wed", value: 3 },
  { label: "Thu", value: 4 },
  { label: "Fri", value: 5 },
  { label: "Sat", value: 6 },
];

interface TaskRecurrenceFieldsProps {
  frequency: RecurrenceFrequency | "none";
  interval: string;
  endDate: string;
  daysOfWeek: number[];
  autoMoveToToday: boolean;
  autoMoveLockedByEndDate?: boolean;
  onFrequencyChange: (value: RecurrenceFrequency | "none") => void;
  onIntervalChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onDaysOfWeekChange: Dispatch<SetStateAction<number[]>>;
  onAutoMoveToTodayChange: (checked: boolean) => void;
}

/** Recurrence and per-task auto-move fields for TaskEditorDialog. */
export function TaskRecurrenceFields({
  frequency,
  interval,
  endDate,
  daysOfWeek,
  autoMoveToToday,
  autoMoveLockedByEndDate = false,
  onFrequencyChange,
  onIntervalChange,
  onEndDateChange,
  onDaysOfWeekChange,
  onAutoMoveToTodayChange,
}: TaskRecurrenceFieldsProps) {
  return (
    <>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Recurrence
          </label>
          <select
            value={frequency}
            onChange={(e) =>
              onFrequencyChange(e.target.value as RecurrenceFrequency | "none")
            }
            className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="none">Does not repeat</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="weekdays">Weekdays (Mon–Fri)</option>
            <option value="weekends">Weekends (Sat–Sun)</option>
            <option value="custom">Custom interval (days)</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="task-auto-move-today"
            className="mb-1 block text-xs font-medium text-muted-foreground"
          >
            Auto-move to today
          </label>
          <div className="flex h-9 items-center justify-between gap-2 rounded-md border border-input bg-background px-2.5">
            <span className="truncate text-xs text-muted-foreground">
              {autoMoveLockedByEndDate
                ? "On (End Date)"
                : autoMoveToToday
                  ? "On if past due"
                  : "Off"}
            </span>
            <Switch
              id="task-auto-move-today"
              checked={autoMoveLockedByEndDate || autoMoveToToday}
              disabled={autoMoveLockedByEndDate}
              onCheckedChange={onAutoMoveToTodayChange}
              ariaLabel="Automatically move this uncompleted past task to today"
            />
          </div>
        </div>
        {frequency !== "none" &&
        frequency !== "weekdays" &&
        frequency !== "weekends" ? (
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Repeat Every (interval)
            </label>
            <Input
              type="number"
              min={1}
              max={365}
              value={interval}
              onChange={(e) => onIntervalChange(e.target.value)}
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
              onChange={(e) => onEndDateChange(e.target.value)}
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
                    onDaysOfWeekChange((prev) =>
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
    </>
  );
}
