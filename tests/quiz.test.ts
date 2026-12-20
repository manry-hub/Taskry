import { describe, expect, it } from "vitest";
import {
  QUIZ_CATALOG,
  QUIZ_FORMAT_LABELS,
  QUIZ_ROLE_LABELS,
} from "@/lib/quiz/catalog";
import {
  haveDocumentsEqualContent,
  reconcileDocuments,
} from "@/lib/sync/merge";
import {
  applyDeleteQuizSession,
  applySaveQuizSession,
} from "@/lib/utils/document-mutations";
import {
  createQuizSession,
  getSessionQuestion,
  isQuizAnswerValid,
  pickSessionQuestionIds,
  QUESTIONS_PER_SESSION,
  recordQuizAnswer,
  sortQuizSessionsDesc,
} from "@/lib/utils/quiz";
import {
  createEmptyTaskryDocument,
  taskryDocumentSchema,
} from "@/lib/validations/taskry";
import type { QuizAnswerFormat, QuizRole } from "@/types/quiz";

describe("Interactive Decision Quiz", () => {
  it("keeps backward compatibility when parsing documents without quizSessions", () => {
    const empty = createEmptyTaskryDocument("2026-12-20T00:00:00.000Z");
    const legacyDoc = {
      schemaVersion: empty.schemaVersion,
      metadata: empty.metadata,
      settings: empty.settings,
      lists: empty.lists,
      tasks: empty.tasks,
      notes: empty.notes,
    };

    const parsed = taskryDocumentSchema.parse(legacyDoc);
    expect(parsed.quizSessions).toEqual([]);
  });

  it("provides one dedicated quiz per role across all 11 roles including Frontend, Backend, and Tester Engineer", () => {
    const expectedRoles = Object.keys(QUIZ_ROLE_LABELS) as QuizRole[];
    const expectedFormats = Object.keys(
      QUIZ_FORMAT_LABELS,
    ) as QuizAnswerFormat[];

    expect(expectedRoles).toHaveLength(11);
    expect(expectedRoles).toContain("frontend_engineer");
    expect(expectedRoles).toContain("backend_engineer");
    expect(expectedRoles).toContain("tester_engineer");
    expect(QUIZ_CATALOG).toHaveLength(11);

    const catalogRoles = new Set(QUIZ_CATALOG.map((quiz) => quiz.role));
    for (const role of expectedRoles) {
      expect(catalogRoles.has(role)).toBe(true);
    }

    for (const quiz of QUIZ_CATALOG) {
      const presentFormats = new Set(quiz.questions.map((q) => q.format));
      for (const format of expectedFormats) {
        expect(presentFormats.has(format)).toBe(true);
      }

      for (const q of quiz.questions) {
        expect(q.feedback.recommended.trim().length).toBeGreaterThan(0);
        expect(q.feedback.good.trim().length).toBeGreaterThan(0);
        expect(q.feedback.bad.trim().length).toBeGreaterThan(0);

        if (q.format === "single_choice") {
          expect(q.options?.length ?? 0).toBeGreaterThanOrEqual(2);
          expect(q.feedback.choiceBreakdown).toHaveLength(
            q.options?.length ?? 0,
          );
        }
        if (q.format === "yes_no") {
          expect(q.feedback.choiceBreakdown).toHaveLength(2);
        }
      }
    }
  });

  it("enforces required non-empty answers for all 4 formats", () => {
    const quiz = QUIZ_CATALOG[0];
    const singleChoiceQ = quiz.questions.find(
      (q) => q.format === "single_choice",
    )!;
    const shortTextQ = quiz.questions.find((q) => q.format === "short_text")!;
    const longTextQ = quiz.questions.find((q) => q.format === "long_text")!;
    const yesNoQ = quiz.questions.find((q) => q.format === "yes_no")!;

    expect(isQuizAnswerValid(singleChoiceQ, "")).toBe(false);
    expect(isQuizAnswerValid(singleChoiceQ, "invalid-id")).toBe(false);
    expect(isQuizAnswerValid(singleChoiceQ, "a")).toBe(true);

    expect(isQuizAnswerValid(shortTextQ, "   ")).toBe(false);
    expect(isQuizAnswerValid(shortTextQ, "Protect user trust first.")).toBe(
      true,
    );

    expect(isQuizAnswerValid(longTextQ, "\n  \t")).toBe(false);
    expect(
      isQuizAnswerValid(longTextQ, "Pin current behavior with tests first."),
    ).toBe(true);

    expect(isQuizAnswerValid(yesNoQ, "")).toBe(false);
    expect(isQuizAnswerValid(yesNoQ, "maybe")).toBe(false);
    expect(isQuizAnswerValid(yesNoQ, "yes")).toBe(true);
    expect(isQuizAnswerValid(yesNoQ, "no")).toBe(true);
  });

  it("records feedback snapshots on each answer and completes on the final question", () => {
    const quiz = QUIZ_CATALOG.find((item) => item.role === "frontend_engineer")!;
    let session = createQuizSession(
      quiz,
      "session-1",
      "2026-12-20T10:00:00.000Z",
    );

    expect(session.status).toBe("in_progress");
    expect(session.currentQuestionIndex).toBe(0);

    const unchanged = recordQuizAnswer(
      session,
      quiz,
      "   ",
      "2026-12-20T10:01:00.000Z",
    );
    expect(unchanged).toBe(session);

    const expectedCount = session.totalQuestions;
    expect(expectedCount).toBe(QUESTIONS_PER_SESSION);

    for (let i = 0; i < expectedCount; i += 1) {
      const q = getSessionQuestion(session, quiz)!;
      const answer =
        q.format === "single_choice"
          ? q.options![0].id
          : q.format === "yes_no"
            ? "yes"
            : `Thoughtful perspective for ${q.id}`;

      session = recordQuizAnswer(
        session,
        quiz,
        answer,
        `2026-12-20T10:0${i}:00.000Z`,
      );

      if (i < expectedCount - 1) {
        expect(session.status).toBe("in_progress");
        expect(session.currentQuestionIndex).toBe(i + 1);
        expect(session.completedAt).toBeNull();
      }
    }

    expect(session.status).toBe("completed");
    expect(session.completedAt).not.toBeNull();
    expect(session.questionIds).toHaveLength(expectedCount);
    expect(session.answers).toHaveLength(expectedCount);
    const firstQuestion = getSessionQuestion(session, quiz, 0)!;
    expect(session.answers[0].questionId).toBe(firstQuestion.id);
    expect(session.answers[0].feedbackSnapshot?.recommended).toBe(
      firstQuestion.feedback.recommended,
    );
  });

  it("samples exactly 10 unique random questions when a role bank has 200 questions", () => {
    const template = QUIZ_CATALOG[0].questions[0];
    const bank200 = Array.from({ length: 200 }, (_, index) => ({
      ...template,
      id: `q-${index + 1}`,
    }));

    const picked = pickSessionQuestionIds(bank200, QUESTIONS_PER_SESSION);
    expect(picked).toHaveLength(10);
    expect(new Set(picked).size).toBe(10);
    for (const id of picked) {
      expect(bank200.some((q) => q.id === id)).toBe(true);
    }
  });

  it("persists, sorts, deletes, and merges quiz sessions safely across documents", () => {
    const quiz = QUIZ_CATALOG[0];
    const base = createEmptyTaskryDocument("2026-12-20T00:00:00.000Z");

    const s1 = createQuizSession(quiz, "s-1", "2026-12-20T08:00:00.000Z");
    const s2 = createQuizSession(quiz, "s-2", "2026-12-20T09:00:00.000Z");

    const localDoc = applySaveQuizSession(
      base,
      s1,
      "2026-12-20T08:05:00.000Z",
    );
    const remoteDoc = applySaveQuizSession(
      base,
      s2,
      "2026-12-20T09:05:00.000Z",
    );

    expect(haveDocumentsEqualContent(base, localDoc)).toBe(false);

    const reconciled = reconcileDocuments(localDoc, remoteDoc);
    expect(reconciled.hasCollisions).toBe(false);
    expect(reconciled.mergedDocument.quizSessions).toHaveLength(2);
    expect(
      sortQuizSessionsDesc(reconciled.mergedDocument.quizSessions ?? [])[0].id,
    ).toBe("s-2");

    const afterDelete = applyDeleteQuizSession(
      reconciled.mergedDocument,
      "s-1",
    );
    expect(afterDelete.quizSessions).toHaveLength(1);
    expect(afterDelete.quizSessions?.[0].id).toBe("s-2");
  });
});
