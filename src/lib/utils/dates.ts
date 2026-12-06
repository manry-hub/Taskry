import type { WeekStartOption } from "@/types/taskry";

/** Formats a local Date into a timezone-safe YYYY-MM-DD string. */
export function formatIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Returns today's date in YYYY-MM-DD using the user's local calendar. */
export function getTodayIsoDate(): string {
  return formatIsoDate(new Date());
}

/** Parses a YYYY-MM-DD string into a local midnight Date. */
export function parseIsoDate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

/** Adds delta days to a YYYY-MM-DD string safely without UTC drift. */
export function addDaysIso(iso: string, deltaDays: number): string {
  const date = parseIsoDate(iso);
  date.setDate(date.getDate() + deltaDays);
  return formatIsoDate(date);
}

/** Resolves a WeekStartOption ("monday" | "sunday" | "today" | number) to JS weekday 0..6. */
export function resolveWeekStartDay(weekStartsOn: WeekStartOption = "monday"): number {
  if (weekStartsOn === "monday") return 1;
  if (weekStartsOn === "sunday") return 0;
  if (weekStartsOn === "today") return new Date().getDay();
  return weekStartsOn;
}

/** Returns the 7 YYYY-MM-DD dates for the week containing anchorIso. */
export function getWeekDays(
  anchorIso: string,
  weekStartsOn: WeekStartOption = "monday",
): string[] {
  const startDay = resolveWeekStartDay(weekStartsOn);
  const anchor = parseIsoDate(anchorIso);
  const currentDay = anchor.getDay();
  const diff = (currentDay - startDay + 7) % 7;
  const startIso = addDaysIso(anchorIso, -diff);

  return Array.from({ length: 7 }, (_, index) => addDaysIso(startIso, index));
}

/** Formats a YYYY-MM-DD date for a day column header. */
export function formatDayHeader(iso: string): {
  weekday: string;
  dayNumber: string;
  monthShort: string;
} {
  const date = parseIsoDate(iso);
  return {
    weekday: date.toLocaleDateString("en-US", { weekday: "short" }),
    dayNumber: String(date.getDate()),
    monthShort: date.toLocaleDateString("en-US", { month: "short" }),
  };
}

/** Formats a human-readable date range label for a 7-day week. */
export function formatWeekRange(days: string[]): string {
  if (days.length === 0) return "";
  const first = parseIsoDate(days[0]);
  const last = parseIsoDate(days[days.length - 1]);
  const firstLabel = first.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  const lastLabel = last.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return `${firstLabel} – ${lastLabel}`;
}
