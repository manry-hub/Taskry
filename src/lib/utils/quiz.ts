import type {
  QuizAnswerRecord,
  QuizDefinition,
  QuizQuestion,
  QuizSession,
} from "@/types/quiz";

export const SHORT_TEXT_MAX_LENGTH = 500;
export const LONG_TEXT_MAX_LENGTH = 5000;
export const QUESTIONS_PER_SESSION = 10;

/** Fisher-Yates shuffle returning a new array without mutating the source. */
export function shuffleArray<T>(
  items: readonly T[],
  rng: () => number = Math.random,
): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Selects up to `limit` random unique question IDs from a role's bank. */
export function pickSessionQuestionIds(
  questions: readonly QuizQuestion[],
  limit: number = QUESTIONS_PER_SESSION,
  rng: () => number = Math.random,
): string[] {
  const count = Math.max(0, Math.min(limit, questions.length));
  return shuffleArray(questions, rng)
    .slice(0, count)
    .map((question) => question.id);
}

/** Resolves the question at the given index using persisted shuffled IDs when present. */
export function getSessionQuestion(
  session: QuizSession,
  quiz: QuizDefinition,
  index: number = session.currentQuestionIndex,
): QuizQuestion | undefined {
  if (session.questionIds && session.questionIds.length > 0) {
    const targetId = session.questionIds[index];
    if (!targetId) return undefined;
    return quiz.questions.find((question) => question.id === targetId);
  }
  return quiz.questions[index];
}

/** Creates a fresh in-progress session with shuffled question IDs (up to 10 per run). */
export function createQuizSession(
  quiz: QuizDefinition,
  id: string,
  nowIso: string = new Date().toISOString(),
  rng: () => number = Math.random,
): QuizSession {
  const questionIds = pickSessionQuestionIds(
    quiz.questions,
    QUESTIONS_PER_SESSION,
    rng,
  );
  return {
    id,
    quizId: quiz.id,
    quizTitle: quiz.title,
    status: "in_progress",
    questionIds,
    currentQuestionIndex: 0,
    totalQuestions: questionIds.length,
    answers: [],
    startedAt: nowIso,
    completedAt: null,
    updatedAt: nowIso,
  };
}

/** Enforces that every answer is non-empty and conforms to the question format. */
export function isQuizAnswerValid(
  question: QuizQuestion,
  rawValue: string,
): boolean {
  const trimmed = rawValue.trim();
  if (!trimmed) return false;

  switch (question.format) {
    case "single_choice":
      return Boolean(question.options?.some((opt) => opt.id === trimmed));
    case "yes_no":
      return trimmed === "yes" || trimmed === "no";
    case "short_text":
      return trimmed.length <= SHORT_TEXT_MAX_LENGTH;
    case "long_text":
      return trimmed.length <= LONG_TEXT_MAX_LENGTH;
    default:
      return false;
  }
}

function getDisplayValue(question: QuizQuestion, trimmedValue: string): string {
  if (question.format === "single_choice") {
    return (
      question.options?.find((opt) => opt.id === trimmedValue)?.label ??
      trimmedValue
    );
  }
  if (question.format === "yes_no") {
    return trimmedValue === "yes" ? "Yes" : "No";
  }
  return trimmedValue;
}

/**
 * Records a validated answer for the current question and immediately advances
 * to the next question in the shuffled session sequence.
 */
export function recordQuizAnswer(
  session: QuizSession,
  quiz: QuizDefinition,
  rawValue: string,
  nowIso: string = new Date().toISOString(),
): QuizSession {
  if (session.status === "completed") return session;

  const question = getSessionQuestion(session, quiz);
  if (!question) return session;

  const trimmed = rawValue.trim();
  if (!isQuizAnswerValid(question, trimmed)) {
    return session;
  }

  const record: QuizAnswerRecord = {
    questionId: question.id,
    role: question.role,
    theme: question.theme,
    format: question.format,
    promptSnapshot: question.prompt,
    ...(question.context ? { contextSnapshot: question.context } : {}),
    value: trimmed,
    displayValue: getDisplayValue(question, trimmed),
    feedbackSnapshot: question.feedback,
    answeredAt: nowIso,
  };

  const existingIdx = session.answers.findIndex(
    (entry) => entry.questionId === question.id,
  );
  const nextAnswers =
    existingIdx >= 0
      ? session.answers.map((entry, idx) =>
          idx === existingIdx ? record : entry,
        )
      : [...session.answers, record];

  const sessionTotal = session.questionIds?.length ?? quiz.questions.length;
  const nextIndex = session.currentQuestionIndex + 1;
  const isFinished = nextIndex >= sessionTotal;

  return {
    ...session,
    status: isFinished ? "completed" : "in_progress",
    currentQuestionIndex: isFinished ? sessionTotal : nextIndex,
    answers: nextAnswers,
    completedAt: isFinished ? nowIso : null,
    updatedAt: nowIso,
  };
}

/** Returns sessions ordered from most recently updated to oldest. */
export function sortQuizSessionsDesc(sessions: QuizSession[]): QuizSession[] {
  return [...sessions].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );
}

/** Formats an ISO timestamp into a concise readable date and time string. */
export function formatQuizTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
