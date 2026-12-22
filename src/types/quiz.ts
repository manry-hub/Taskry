export type QuizRole =
  | "software_engineer"
  | "frontend_engineer"
  | "backend_engineer"
  | "tester_engineer"
  | "it_manager"
  | "it_product_manager"
  | "ceo"
  | "cto"
  | "it_operations_manager"
  | "project_manager"
  | "devops_engineer";

export type QuizTheme =
  | "situational"
  | "problem_solving"
  | "strategic_thinking"
  | "risk_assessment"
  | "decision_making"
  | "leadership"
  | "resource_allocation"
  | "prioritization"
  | "trade_off"
  | "evaluation";

export type QuizAnswerFormat =
  | "single_choice"
  | "short_text"
  | "long_text"
  | "yes_no";

export type QuizSessionStatus = "in_progress" | "completed";

export interface QuizQuestionOption {
  id: string;
  label: string;
}

export interface QuizChoiceFeedback {
  optionId: string;
  label: string;
  good: string;
  bad: string;
}

export interface QuizQuestionFeedback {
  recommended: string;
  good: string;
  bad: string;
  choiceBreakdown?: QuizChoiceFeedback[];
}

export interface QuizQuestion {
  id: string;
  role: QuizRole;
  theme: QuizTheme;
  format: QuizAnswerFormat;
  prompt: string;
  context?: string;
  options?: QuizQuestionOption[];
  feedback: QuizQuestionFeedback;
}

export interface QuizDefinition {
  id: string;
  role: QuizRole;
  title: string;
  description: string;
  questions: QuizQuestion[];
}

export interface QuizAnswerRecord {
  questionId: string;
  role: QuizRole;
  theme: QuizTheme;
  format: QuizAnswerFormat;
  promptSnapshot: string;
  contextSnapshot?: string;
  value: string;
  displayValue: string;
  feedbackSnapshot?: QuizQuestionFeedback;
  answeredAt: string;
}

export interface QuizSession {
  id: string;
  quizId: string;
  quizTitle: string;
  status: QuizSessionStatus;
  questionIds?: string[];
  currentQuestionIndex: number;
  totalQuestions: number;
  answers: QuizAnswerRecord[];
  startedAt: string;
  completedAt: string | null;
  updatedAt: string;
}
