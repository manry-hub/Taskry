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
  "weekends",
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

export const taskActivityActionSchema = z.enum([
  "created",
  "updated",
  "completed",
  "reopened",
  "moved",
  "auto_moved",
  "subtask_added",
  "subtask_completed",
  "subtask_reopened",
  "subtask_deleted",
]);

export const taskActivityEntrySchema = z.object({
  id: z.string().min(1),
  action: taskActivityActionSchema,
  message: z.string().min(1).max(300),
  at: z.string().min(1),
});

export const taskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(500),
  description: z.string().max(20000).default(""),
  date: z.string().regex(isoDateRegex).nullable(),
  startDate: z.string().regex(isoDateRegex).nullable().optional(),
  endDate: z.string().regex(isoDateRegex).nullable().default(null),
  startTime: z.string().regex(timeRegex).nullable(),
  endTime: z.string().regex(timeRegex).nullable(),
  priority: taskPrioritySchema,
  color: z.string().max(64).nullable(),
  completed: z.boolean(),
  listId: z.string().min(1).nullable(),
  subtasks: z.array(subtaskSchema),
  recurringRule: recurringRuleSchema.nullable(),
  recurringGroupId: z.string().min(1).nullable().default(null),
  autoMoveToToday: z.boolean().default(false),
  link: z.string().max(2048).nullable().default(null),
  position: z.number(),
  activityLog: z.array(taskActivityEntrySchema).max(50).optional(),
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
  notificationsEnabled: z.boolean().default(true),
  deadlineReminderMinutes: z.number().int().min(5).max(180).default(30),
  dailyDigestEnabled: z.boolean().default(true),
  dailyDigestTime: z.string().regex(timeRegex).default("07:00"),
});

export const noteSchema = z.object({
  id: z.string().min(1),
  title: z.string().max(300).default("Untitled Note"),
  content: z.string().max(50000).default(""),
  folder: z.string().max(300).nullable().optional(),
  pinned: z.boolean().default(false),
  color: z.string().max(64).nullable().default(null),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const quizRoleSchema = z.enum([
  "software_engineer",
  "frontend_engineer",
  "backend_engineer",
  "tester_engineer",
  "it_manager",
  "it_product_manager",
  "ceo",
  "cto",
  "it_operations_manager",
  "project_manager",
  "devops_engineer",
]);

export const quizThemeSchema = z.enum([
  "situational",
  "problem_solving",
  "strategic_thinking",
  "risk_assessment",
  "decision_making",
  "leadership",
  "resource_allocation",
  "prioritization",
  "trade_off",
  "evaluation",
]);

export const quizAnswerFormatSchema = z.enum([
  "single_choice",
  "short_text",
  "long_text",
  "yes_no",
]);

export const quizSessionStatusSchema = z.enum(["in_progress", "completed"]);

export const quizChoiceFeedbackSchema = z.object({
  optionId: z.string().min(1),
  label: z.string().min(1).max(1000),
  good: z.string().min(1).max(2000),
  bad: z.string().min(1).max(2000),
});

export const quizQuestionFeedbackSchema = z.object({
  recommended: z.string().min(1).max(2000),
  good: z.string().min(1).max(2000),
  bad: z.string().min(1).max(2000),
  choiceBreakdown: z.array(quizChoiceFeedbackSchema).optional(),
});

export const quizAnswerRecordSchema = z.object({
  questionId: z.string().min(1),
  role: quizRoleSchema,
  theme: quizThemeSchema,
  format: quizAnswerFormatSchema,
  promptSnapshot: z.string().min(1).max(2000),
  contextSnapshot: z.string().max(2000).optional(),
  value: z.string().trim().min(1).max(5000),
  displayValue: z.string().trim().min(1).max(5000),
  feedbackSnapshot: quizQuestionFeedbackSchema.optional(),
  answeredAt: z.string().min(1),
});

export const quizSessionSchema = z.object({
  id: z.string().min(1),
  quizId: z.string().min(1),
  quizTitle: z.string().min(1).max(300),
  status: quizSessionStatusSchema,
  questionIds: z.array(z.string().min(1)).optional(),
  currentQuestionIndex: z.number().int().min(0),
  totalQuestions: z.number().int().min(1),
  answers: z.array(quizAnswerRecordSchema),
  startedAt: z.string().min(1),
  completedAt: z.string().nullable(),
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
  quizSessions: z.array(quizSessionSchema).default([]),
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
  folder: z.string().max(300).nullable().optional(),
  pinned: z.boolean().optional(),
  color: z.string().max(64).nullable().optional(),
});

export const quickUpdateNoteSchema = z
  .object({
    title: z.string().trim().max(300).optional(),
    content: z.string().max(50000).optional(),
    folder: z.string().max(300).nullable().optional(),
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
      notificationsEnabled: true,
      deadlineReminderMinutes: 30,
      dailyDigestEnabled: true,
      dailyDigestTime: "07:00",
    },
    lists: [],
    tasks: [],
    notes: [],
    quizSessions: [],
  };
}
