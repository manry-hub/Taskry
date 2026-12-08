"use client";

import { useMemo } from "react";
import { Clock, X } from "lucide-react";
import type { TimeFormat } from "@/types/taskry";

const MINUTE_OPTIONS = ["00", "15", "30", "45"];

interface TimePickerFieldProps {
  id: string;
  label: string;
  value: string;
  timeFormat: TimeFormat;
  onChange: (value: string) => void;
}

function formatHourLabel(hour24: number, timeFormat: TimeFormat): string {
  const padded = String(hour24).padStart(2, "0");
  if (timeFormat === "24h") return padded;
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12} ${period}`;
}

/** Optional split Hour + Minute (00/15/30/45) time selector with clear button. */
export function TimePickerField({
  id,
  label,
  value,
  timeFormat,
  onChange,
}: TimePickerFieldProps) {
  const [rawHour = "", rawMinute = ""] = value ? value.split(":") : ["", ""];

  const hourOptions = useMemo(
    () =>
      Array.from({ length: 24 }, (_, hour24) => ({
        value: String(hour24).padStart(2, "0"),
        label: formatHourLabel(hour24, timeFormat),
      })),
    [timeFormat],
  );

  const minuteOptions = useMemo(() => {
    if (rawMinute && !MINUTE_OPTIONS.includes(rawMinute)) {
      return [...MINUTE_OPTIONS, rawMinute].sort();
    }
    return MINUTE_OPTIONS;
  }, [rawMinute]);

  const handleHourChange = (nextHour: string) => {
    if (!nextHour) {
      onChange("");
      return;
    }
    const nextMin =
      rawMinute && minuteOptions.includes(rawMinute) ? rawMinute : "00";
    onChange(`${nextHour}:${nextMin}`);
  };

  const handleMinuteChange = (nextMinute: string) => {
    if (!nextMinute) {
      if (rawHour) {
        onChange(`${rawHour}:00`);
      } else {
        onChange("");
      }
      return;
    }
    const nextHour = rawHour || "09";
    onChange(`${nextHour}:${nextMinute}`);
  };

  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <label
          htmlFor={`${id}-hour`}
          className="flex items-center gap-1 text-xs font-medium text-muted-foreground"
        >
          <Clock className="h-3 w-3" />
          {label}
        </label>
        {value ? (
          <button
            type="button"
            aria-label={`Clear ${label}`}
            onClick={() => onChange("")}
            className="inline-flex items-center gap-0.5 rounded px-1 py-0.5 text-[10px] text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="h-3 w-3" />
            Clear
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        <select
          id={`${id}-hour`}
          aria-label={`${label} hour`}
          value={rawHour}
          onChange={(e) => handleHourChange(e.target.value)}
          className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">Hour</option>
          {hourOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          id={`${id}-minute`}
          aria-label={`${label} minute`}
          value={rawMinute}
          onChange={(e) => handleMinuteChange(e.target.value)}
          className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">Min</option>
          {minuteOptions.map((min) => (
            <option key={min} value={min}>
              :{min}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
