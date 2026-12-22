"use client";

import { useMemo, useState } from "react";
import { QuizCatalog } from "@/components/quiz/quiz-catalog";
import { QuizHistoryList } from "@/components/quiz/quiz-history-list";
import { QuizPlayer } from "@/components/quiz/quiz-player";
import { QuizRecap } from "@/components/quiz/quiz-recap";
import { getQuizById, QUIZ_CATALOG } from "@/lib/quiz/catalog";
import { createEntityId } from "@/lib/utils/document-mutations";
import {
  createQuizSession,
  recordQuizAnswer,
  sortQuizSessionsDesc,
} from "@/lib/utils/quiz";
import type {
  QuizAnswerRecord,
  QuizDefinition,
  QuizSession,
} from "@/types/quiz";

type QuizScreen = "catalog" | "playing" | "recap" | "history";

interface QuizViewProps {
  sessions: QuizSession[];
  onSaveSession: (session: QuizSession) => void;
  onDeleteSession: (sessionId: string) => void;
}

export function QuizView({
  sessions,
  onSaveSession,
  onDeleteSession,
}: QuizViewProps) {
  const [screen, setScreen] = useState<QuizScreen>("catalog");
  const [activeSession, setActiveSession] = useState<QuizSession | null>(null);

  const sortedSessions = useMemo(
    () => sortQuizSessionsDesc(sessions),
    [sessions],
  );

  const handleStartQuiz = (quiz: QuizDefinition) => {
    const newSession = createQuizSession(quiz, createEntityId());
    setActiveSession(newSession);
    onSaveSession(newSession);
    setScreen("playing");
  };

  const handleResumeSession = (session: QuizSession) => {
    const quiz = getQuizById(session.quizId);
    if (!quiz) return;
    setActiveSession(session);
    setScreen("playing");
  };

  const handleSubmitAnswer = (rawValue: string): QuizAnswerRecord | null => {
    if (!activeSession) return null;
    const quiz = getQuizById(activeSession.quizId);
    if (!quiz) return null;

    const updated = recordQuizAnswer(activeSession, quiz, rawValue);
    if (updated === activeSession) return null;

    setActiveSession(updated);
    onSaveSession(updated);
    return updated.answers[updated.answers.length - 1] ?? null;
  };

  const handleViewSession = (session: QuizSession) => {
    setActiveSession(session);
    setScreen("recap");
  };

  const handleDeleteSession = (sessionId: string) => {
    onDeleteSession(sessionId);
    if (activeSession?.id === sessionId) {
      setActiveSession(null);
      setScreen("history");
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
      {screen === "playing" && activeSession && (() => {
        const quiz = getQuizById(activeSession.quizId);
        if (!quiz) return null;
        return (
          <QuizPlayer
            key={activeSession.id}
            quiz={quiz}
            session={activeSession}
            onSubmitAnswer={handleSubmitAnswer}
            onFinishRecap={() => setScreen("recap")}
            onSaveAndExit={() => {
              onSaveSession(activeSession);
              setScreen("catalog");
            }}
          />
        );
      })()}

      {screen === "recap" && activeSession && (
        <QuizRecap
          session={activeSession}
          onBackToCatalog={() => setScreen("catalog")}
          onOpenHistory={() => setScreen("history")}
          onResumeSession={
            activeSession.status === "in_progress"
              ? handleResumeSession
              : undefined
          }
        />
      )}

      {screen === "history" && (
        <QuizHistoryList
          sessions={sortedSessions}
          onBackToCatalog={() => setScreen("catalog")}
          onViewSession={handleViewSession}
          onResumeSession={handleResumeSession}
          onDeleteSession={handleDeleteSession}
        />
      )}

      {screen === "catalog" && (
        <QuizCatalog
          quizzes={QUIZ_CATALOG}
          sessions={sortedSessions}
          onStartQuiz={handleStartQuiz}
          onResumeSession={handleResumeSession}
          onOpenHistory={() => setScreen("history")}
        />
      )}
    </div>
  );
}
