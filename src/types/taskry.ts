import type { QuizSession } from "@/types/quiz";

export type {
  QuizAnswerFormat,
  QuizAnswerRecord,
  QuizChoiceFeedback,
  QuizDefinition,
  QuizQuestion,
  QuizQuestionFeedback,
  QuizQuestionOption,
  QuizRole,
  QuizSession,
  QuizSessionStatus,
  QuizTheme,
} from "@/types/quiz";

export type TaskPriority = "none" | "low" | "medium" | "high";

export type RecurrenceFrequency =
  | "daily"
  | "weekly"
  | "monthly"
  | "weekdays"
  | "weekends"
  | "custom";

export interface RecurringRule {
  frequency: RecurrenceFrequency;
  interval: number;
  daysOfWeek?: number[];
  endDate?: string | null;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export type TaskActivityAction =
  | "created"
  | "updated"
  | "completed"
  | "reopened"
  | "moved"
  | "auto_moved"
  | "subtask_added"
  | "subtask_completed"
  | "subtask_reopened"
  | "subtask_deleted";

export interface TaskActivityEntry {
  id: string;
  action: TaskActivityAction;
  message: string;
  at: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  /** Current scheduled column date on the board (updated by auto-move). */
  date: string | null;
  /** Anchored original start date (preserved when auto-move rolls `date` forward). */
  startDate?: string | null;
  endDate?: string | null;
  startTime: string | null;
  endTime: string | null;
  priority: TaskPriority;
  color: string | null;
  completed: boolean;
  listId: string | null;
  subtasks: Subtask[];
  recurringRule: RecurringRule | null;
  recurringGroupId?: string | null;
  autoMoveToToday?: boolean;
  link?: string | null;
  position: number;
  activityLog?: TaskActivityEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface TaskList {
  id: string;
  name: string;
  color: string;
  icon: string | null;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export type ThemePreference = "system" | "light" | "dark";
export type TimeFormat = "12h" | "24h";

export type WeekStartOption = "monday" | "sunday" | "today" | number;

export interface TaskrySettings {
  theme: ThemePreference;
  weekStartsOn: WeekStartOption;
  timeFormat: TimeFormat;
  showCalendar: boolean;
  showCustomLists: boolean;
  autoMoveOldTasks: boolean;
  moveCompletedToBottom: boolean;
  moveCompletedSubtasksToBottom: boolean;
  calendarColumns: number;
  customListColumns: number;
  pomodoroFocusMinutes: number;
  pomodoroBreakMinutes: number;
  pomodoroPlayMusic: boolean;
  notificationsEnabled: boolean;
  deadlineReminderMinutes: number;
  dailyDigestEnabled: boolean;
  dailyDigestTime: string;
}

export interface TaskryMetadata {
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  folder?: string | null;
  pinned: boolean;
  color: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskryDocument {
  schemaVersion: 1;
  metadata: TaskryMetadata;
  settings: TaskrySettings;
  lists: TaskList[];
  tasks: Task[];
  notes: Note[];
  quizSessions?: QuizSession[];
}

export interface TasksApiPayload {
  document: TaskryDocument;
  sha: string;
}
