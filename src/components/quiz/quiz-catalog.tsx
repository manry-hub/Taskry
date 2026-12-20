"use client";

import { ArrowRight, History, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QUIZ_THEME_LABELS } from "@/lib/quiz/catalog";
import { QUESTIONS_PER_SESSION } from "@/lib/utils/quiz";
import type { QuizDefinition, QuizSession } from "@/types/quiz";

interface QuizCatalogProps {
  quizzes: QuizDefinition[];
  sessions: QuizSession[];
  onStartQuiz: (quiz: QuizDefinition) => void;
  onResumeSession: (session: QuizSession) => void;
  onOpenHistory: () => void;
}

export function QuizCatalog({
  quizzes,
  sessions,
  onStartQuiz,
  onResumeSession,
  onOpenHistory,
}: QuizCatalogProps) {
  const inProgressSessions = sessions.filter(
    (session) => session.status === "in_progress",
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight">
            Interactive Decision Quiz
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Choose a role below to explore realistic decision scenarios. After
            each answer, see the recommended perspective and Good/Bad trade-offs
            for every option — saved in your recap history.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onOpenHistory}
          className="shrink-0 self-start"
        >
          <History className="mr-2 h-4 w-4" />
          History ({sessions.length})
        </Button>
      </div>

      {inProgressSessions.length > 0 && (
        <section className="rounded-xl border border-border bg-muted/30 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5">
              <p className="text-sm font-medium">Continue where you left off</p>
              <p className="text-xs text-muted-foreground">
                {inProgressSessions[0].quizTitle} · Answered{" "}
                {inProgressSessions[0].answers.length} of{" "}
                {inProgressSessions[0].totalQuestions} questions
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onResumeSession(inProgressSessions[0])}
              className="shrink-0 self-start sm:self-auto"
            >
              Resume Session
              <ArrowRight className="ml-2 h-3.5 w-3.5" />
            </Button>
          </div>
        </section>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {quizzes.map((quiz) => {
          const themes = Array.from(
            new Set(quiz.questions.map((q) => q.theme)),
          );
          const completedCount = sessions.filter(
            (s) => s.quizId === quiz.id && s.status === "completed",
          ).length;

          return (
            <article
              key={quiz.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-sm font-semibold leading-snug tracking-tight">
                    {quiz.title}
                  </h2>
                  <Badge variant="muted" className="shrink-0">
                    {Math.min(QUESTIONS_PER_SESSION, quiz.questions.length)}{" "}
                    random / {quiz.questions.length}
                  </Badge>
                </div>

                <p className="text-xs leading-relaxed text-muted-foreground">
                  {quiz.description}
                </p>

                <div className="flex flex-wrap gap-1">
                  {themes.map((theme) => (
                    <Badge
                      key={theme}
                      variant="muted"
                      className="text-[10px] font-normal"
                    >
                      {QUIZ_THEME_LABELS[theme]}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                <span className="text-[11px] text-muted-foreground">
                  {completedCount > 0
                    ? `${completedCount} completed`
                    : "Not played yet"}
                </span>
                <Button size="sm" onClick={() => onStartQuiz(quiz)}>
                  <Play className="mr-1.5 h-3.5 w-3.5" />
                  Start
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
