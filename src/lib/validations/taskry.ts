import { z } from "zod";
import type { TaskryDocument } from "@/types/taskry";

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;
const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export const taskPrioritySchema = z.enum(["none", "low", "medium", "high"]);

export const recurrenceFrequencySchema = z.enum([
  "daily",
  "weekly",
  "monthly",
  "weekdays",
  "custom",
]);

export const recurringRuleSchema = z.object({
  frequency: recurrenceFrequencySchema,
  interval: z.number().int().min(1).max(365).default(1),
  daysOfWeek: z.array(z.number().int().min(0).max(6)).optional(),
  endDate: z.string().regex(isoDateRegex).nullable().optional(),
});

export const subtaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(300),
  completed: z.boolean(),
  position: z.number(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const taskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(500),
  description: z.string().max(20000).default(""),
  date: z.string().regex(isoDateRegex).nullable(),
  startTime: z.string().regex(timeRegex).nullable(),
  endTime: z.string().regex(timeRegex).nullable(),
  priority: taskPrioritySchema,
  color: z.string().max(64).nullable(),
  completed: z.boolean(),
  listId: z.string().min(1).nullable(),
  subtasks: z.array(subtaskSchema),
  recurringRule: recurringRuleSchema.nullable(),
  recurringGroupId: z.string().min(1).nullable().default(null),
  link: z.string().max(2048).nullable().default(null),
  position: z.number(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const taskListSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(100),
  color: z.string().min(1).max(64),
  icon: z.string().max(64).nullable(),
  position: z.number(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const taskrySettingsSchema = z.object({
  theme: z.enum(["system", "light", "dark"]).default("system"),
  weekStartsOn: z
    .union([
      z.enum(["monday", "sunday", "today"]),
      z.number().int().min(0).max(6),
    ])
    .default("monday"),
  timeFormat: z.enum(["12h", "24h"]).default("24h"),
  showCalendar: z.boolean().default(true),
  showCustomLists: z.boolean().default(true),
  autoMoveOldTasks: z.boolean().default(false),
  moveCompletedToBottom: z.boolean().default(true),
  moveCompletedSubtasksToBottom: z.boolean().default(true),
  calendarColumns: z.number().int().min(1).max(7).default(7),
  customListColumns: z.number().int().min(1).max(4).default(1),
  pomodoroFocusMinutes: z.number().int().min(1).max(180).default(25),
  pomodoroBreakMinutes: z.number().int().min(1).max(60).default(5),
  pomodoroPlayMusic: z.boolean().default(true),
});

export const noteSchema = z.object({
  id: z.string().min(1),
  title: z.string().max(300).default("Untitled Note"),
  content: z.string().max(50000).default(""),
  pinned: z.boolean().default(false),
  color: z.string().max(64).nullable().default(null),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const taskryDocumentSchema = z.object({
  schemaVersion: z.literal(1),
  metadata: z.object({
    createdAt: z.string().min(1),
    updatedAt: z.string().min(1),
  }),
  settings: taskrySettingsSchema,
  lists: z.array(taskListSchema),
  tasks: z.array(taskSchema),
  notes: z.array(noteSchema).default([]),
});

export const putTasksRequestSchema = z.object({
  document: taskryDocumentSchema,
  sha: z.string().min(1),
});

export const quickCreateTaskSchema = z.object({
  title: z.string().trim().min(1).max(500),
  description: z.string().max(20000).optional(),
  date: z.string().regex(isoDateRegex).nullable().optional(),
  startTime: z.string().regex(timeRegex).nullable().optional(),
  endTime: z.string().regex(timeRegex).nullable().optional(),
  priority: taskPrioritySchema.optional(),
  color: z.string().max(64).nullable().optional(),
  listId: z.string().min(1).nullable().optional(),
  link: z.string().max(2048).nullable().optional(),
});

export const quickUpdateTaskSchema = z
  .object({
    title: z.string().trim().min(1).max(500).optional(),
    description: z.string().max(20000).optional(),
    date: z.string().regex(isoDateRegex).nullable().optional(),
    startTime: z.string().regex(timeRegex).nullable().optional(),
    endTime: z.string().regex(timeRegex).nullable().optional(),
    priority: taskPrioritySchema.optional(),
    color: z.string().max(64).nullable().optional(),
    completed: z.boolean().optional(),
    listId: z.string().min(1).nullable().optional(),
    link: z.string().max(2048).nullable().optional(),
    position: z.number().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update.",
  });

export const quickCreateNoteSchema = z.object({
  title: z.string().trim().max(300).optional(),
  content: z.string().max(50000).optional(),
  pinned: z.boolean().optional(),
  color: z.string().max(64).nullable().optional(),
});

export const quickUpdateNoteSchema = z
  .object({
    title: z.string().trim().max(300).optional(),
    content: z.string().max(50000).optional(),
    pinned: z.boolean().optional(),
    color: z.string().max(64).nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update.",
  });

/** Creates a valid empty schemaVersion 1 TaskryDocument for initial seeding. */
export function createEmptyTaskryDocument(
  nowIso: string = new Date().toISOString(),
): TaskryDocument {
  return {
    schemaVersion: 1,
    metadata: {
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    settings: {
      theme: "system",
      weekStartsOn: "monday",
      timeFormat: "24h",
      showCalendar: true,
      showCustomLists: true,
      autoMoveOldTasks: false,
      moveCompletedToBottom: true,
      moveCompletedSubtasksToBottom: true,
      calendarColumns: 7,
      customListColumns: 1,
      pomodoroFocusMinutes: 25,
      pomodoroBreakMinutes: 5,
      pomodoroPlayMusic: true,
    },
    lists: [],
    tasks: [],
    notes: [],
  };
}
