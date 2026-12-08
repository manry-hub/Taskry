"use client";

import type { Dispatch, SetStateAction } from "react";
import { Input } from "@/components/ui/input";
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
  onFrequencyChange: (value: RecurrenceFrequency | "none") => void;
  onIntervalChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onDaysOfWeekChange: Dispatch<SetStateAction<number[]>>;
}

/** Recurrence frequency, interval, end-date, and weekday selector fields for TaskEditorDialog. */
export function TaskRecurrenceFields({
  frequency,
  interval,
  endDate,
  daysOfWeek,
  onFrequencyChange,
  onIntervalChange,
  onEndDateChange,
  onDaysOfWeekChange,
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
