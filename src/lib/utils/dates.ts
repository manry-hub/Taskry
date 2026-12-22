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
    weekday: date.toLocaleDateString("en-US", { weekday: "long" }),
    dayNumber: String(date.getDate()),
    monthShort: date.toLocaleDateString("en-US", { month: "short" }),
  };
}

/** Returns whole-day difference (toIso - fromIso) safely without DST drift. */
export function diffDaysIso(fromIso: string, toIso: string): number {
  const [fy, fm, fd] = fromIso.split("-").map(Number);
  const [ty, tm, td] = toIso.split("-").map(Number);
  const fromUtc = Date.UTC(fy, (fm ?? 1) - 1, fd ?? 1);
  const toUtc = Date.UTC(ty, (tm ?? 1) - 1, td ?? 1);
  return Math.round((toUtc - fromUtc) / 86400000);
}

/** Returns true when a single-day or multi-day task spans dateIso. */
export function isTaskOnDate(
  task: { date: string | null; endDate?: string | null },
  dateIso: string,
): boolean {
  if (!task.date) return false;
  if (!task.endDate || task.endDate <= task.date) {
    return task.date === dateIso;
  }
  return task.date <= dateIso && dateIso <= task.endDate;
}

/** Formats a compact multi-day range label (e.g. "Dec 23 – Dec 25"), or null for single-day tasks. */
export function formatTaskDateRange(
  startDate: string | null,
  endDate: string | null | undefined,
): string | null {
  if (!startDate || !endDate || endDate <= startDate) return null;
  const start = formatDayHeader(startDate);
  const end = formatDayHeader(endDate);
  return `${start.monthShort} ${start.dayNumber} – ${end.monthShort} ${end.dayNumber}`;
}
