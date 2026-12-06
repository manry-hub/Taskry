import { addDaysIso, formatIsoDate, parseIsoDate } from "@/lib/utils/dates";
import type { RecurringRule, Task } from "@/types/taskry";

/** Computes the next YYYY-MM-DD occurrence date after currentDateIso. */
export function getNextOccurrenceDate(
  currentDateIso: string,
  rule: RecurringRule,
): string | null {
  const interval = Math.max(1, rule.interval || 1);
  let nextIso: string;

  switch (rule.frequency) {
    case "daily":
      nextIso = addDaysIso(currentDateIso, interval);
      break;
    case "weekly":
      nextIso = addDaysIso(currentDateIso, interval * 7);
      break;
    case "monthly": {
      const date = parseIsoDate(currentDateIso);
      const targetDay = date.getDate();
      date.setDate(1);
      date.setMonth(date.getMonth() + interval);
      const maxDaysInMonth = new Date(
        date.getFullYear(),
        date.getMonth() + 1,
        0,
      ).getDate();
      date.setDate(Math.min(targetDay, maxDaysInMonth));
      nextIso = formatIsoDate(date);
      break;
    }
    case "weekdays": {
      let candidate = addDaysIso(currentDateIso, 1);
      if (rule.daysOfWeek && rule.daysOfWeek.length > 0) {
        const allowed = new Set(rule.daysOfWeek);
        for (let i = 0; i < 14; i += 1) {
          if (allowed.has(parseIsoDate(candidate).getDay())) {
            break;
          }
          candidate = addDaysIso(candidate, 1);
        }
      } else {
        while (
          parseIsoDate(candidate).getDay() === 0 ||
          parseIsoDate(candidate).getDay() === 6
        ) {
          candidate = addDaysIso(candidate, 1);
        }
      }
      nextIso = candidate;
      break;
    }
    case "custom":
      nextIso = addDaysIso(currentDateIso, interval);
      break;
  }

  if (rule.endDate && nextIso > rule.endDate) {
    return null;
  }

  return nextIso;
}

/**
 * Generates the next uncompleted recurring task instance if one does not already
 * exist for the computed target date (preventing duplicate occurrences).
 */
export function createNextRecurringTask(
  completedTask: Task,
  existingTasks: Task[],
  createId: () => string,
  nowIso: string = new Date().toISOString(),
): Task | null {
  if (!completedTask.recurringRule || !completedTask.date) {
    return null;
  }

  const nextDate = getNextOccurrenceDate(
    completedTask.date,
    completedTask.recurringRule,
  );
  if (!nextDate) {
    return null;
  }

  const alreadyExists = existingTasks.some(
    (task) =>
      task.id !== completedTask.id &&
      task.date === nextDate &&
      task.title === completedTask.title &&
      task.recurringRule?.frequency === completedTask.recurringRule?.frequency,
  );
  if (alreadyExists) {
    return null;
  }

  return {
    ...completedTask,
    id: createId(),
    date: nextDate,
    completed: false,
    subtasks: completedTask.subtasks.map((sub) => ({
      ...sub,
      id: createId(),
      completed: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    })),
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}
