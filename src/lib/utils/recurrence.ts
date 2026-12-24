import { addDaysIso, formatIsoDate, parseIsoDate } from "@/lib/utils/dates";
import { createTaskActivityEntry } from "@/lib/utils/task-activity";
import type { RecurringRule, Task } from "@/types/taskry";

/**
 * Checks whether two tasks belong to the same recurring series.
 * Prefers stable recurringGroupId when present, falling back to title + frequency
 * for legacy tasks created before recurringGroupId existed.
 */
export function isSameRecurringSeries(a: Task, b: Task): boolean {
  if (a.recurringGroupId && b.recurringGroupId) {
    return a.recurringGroupId === b.recurringGroupId;
  }
  return (
    a.title === b.title &&
    a.recurringRule?.frequency === b.recurringRule?.frequency
  );
}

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
    case "weekends": {
      let candidate = addDaysIso(currentDateIso, 1);
      while (
        parseIsoDate(candidate).getDay() !== 0 &&
        parseIsoDate(candidate).getDay() !== 6
      ) {
        candidate = addDaysIso(candidate, 1);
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
      isSameRecurringSeries(task, completedTask),
  );
  if (alreadyExists) {
    return null;
  }

  return {
    ...completedTask,
    id: createId(),
    date: nextDate,
    startDate: nextDate,
    completed: false,
    subtasks: completedTask.subtasks.map((sub) => ({
      ...sub,
      id: createId(),
      completed: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    })),
    activityLog: [
      createTaskActivityEntry(
        "created",
        "Created from recurring schedule",
        nowIso,
        createId,
      ),
    ],
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

/**
 * Automatically materializes upcoming recurring task occurrences from sourceTask.date
 * across the configured horizon (default 30 days, capped at 60 instances), skipping
 * any date that already has a matching occurrence in the same series.
 */
export function materializeRecurringOccurrences(
  sourceTask: Task,
  existingTasks: Task[],
  horizonDays = 30,
  createId: () => string,
  nowIso: string = new Date().toISOString(),
): Task[] {
  if (!sourceTask.recurringRule || !sourceTask.date) {
    return [];
  }

  const maxDateIso = addDaysIso(sourceTask.date, horizonDays);
  const generated: Task[] = [];
  const allKnown = [...existingTasks];
  let cursorDate = sourceTask.date;

  for (let i = 0; i < 60; i += 1) {
    const nextDate = getNextOccurrenceDate(
      cursorDate,
      sourceTask.recurringRule,
    );
    if (!nextDate || nextDate > maxDateIso) {
      break;
    }

    const alreadyExists = allKnown.some(
      (task) =>
        task.date === nextDate && isSameRecurringSeries(task, sourceTask),
    );

    if (!alreadyExists) {
      const instance: Task = {
        ...sourceTask,
        id: createId(),
        date: nextDate,
        startDate: nextDate,
        completed: false,
        subtasks: sourceTask.subtasks.map((sub) => ({
          ...sub,
          id: createId(),
          completed: false,
          createdAt: nowIso,
          updatedAt: nowIso,
        })),
        activityLog: [
          createTaskActivityEntry(
            "created",
            "Created from recurring schedule",
            nowIso,
            createId,
          ),
        ],
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      generated.push(instance);
      allKnown.push(instance);
    }

    cursorDate = nextDate;
  }

  return generated;
}

/**
 * Removes uncompleted occurrences belonging to the same recurring series.
 * When includeSelf is false (default), preserves previousTask.id.
 */
export function removeRecurringOccurrences(
  previousTask: Task,
  tasks: Task[],
  includeSelf = false,
): Task[] {
  if (!previousTask.recurringRule && !previousTask.recurringGroupId) {
    return includeSelf
      ? tasks.filter((task) => task.id !== previousTask.id)
      : tasks;
  }

  return tasks.filter((task) => {
    if (task.id === previousTask.id) {
      return !includeSelf;
    }
    if (task.completed) return true;
    return !isSameRecurringSeries(task, previousTask);
  });
}
