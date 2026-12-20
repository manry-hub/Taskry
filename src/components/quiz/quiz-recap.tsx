"use client";

import { ArrowLeft, History, Play } from "lucide-react";
import { QuizFeedbackPanel } from "@/components/quiz/quiz-feedback-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  QUIZ_FORMAT_LABELS,
  QUIZ_ROLE_LABELS,
  QUIZ_THEME_LABELS,
} from "@/lib/quiz/catalog";
import { formatQuizTimestamp } from "@/lib/utils/quiz";
import type { QuizSession } from "@/types/quiz";

interface QuizRecapProps {
  session: QuizSession;
  onBackToCatalog: () => void;
  onOpenHistory: () => void;
  onResumeSession?: (session: QuizSession) => void;
}

export function QuizRecap({
  session,
  onBackToCatalog,
  onOpenHistory,
  onResumeSession,
}: QuizRecapProps) {
  const isCompleted = session.status === "completed";
  const timestamp = session.completedAt ?? session.updatedAt;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBackToCatalog}
          className="-ml-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          Back to Quiz
        </Button>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={onOpenHistory}>
            <History className="mr-2 h-4 w-4" />
            History
          </Button>
          {!isCompleted && onResumeSession && (
            <Button size="sm" onClick={() => onResumeSession(session)}>
              <Play className="mr-2 h-3.5 w-3.5" />
              Resume
            </Button>
          )}
        </div>
      </div>

      <header className="space-y-2 rounded-xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-semibold tracking-tight">
            {session.quizTitle}
          </h1>
          <Badge variant={isCompleted ? "default" : "muted"}>
            {isCompleted ? "Completed" : "In Progress"}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {formatQuizTimestamp(timestamp)} · Answered {session.answers.length}{" "}
          of {session.totalQuestions} questions
        </p>
        <p className="text-xs text-muted-foreground">
          Each question includes your answer alongside the recommended
          perspective and Good/Bad trade-offs.
        </p>
      </header>

      <div className="space-y-3">
        {session.answers.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No answers have been recorded in this session yet.
          </div>
        ) : (
          session.answers.map((answer, index) => (
            <article
              key={`${answer.questionId}-${index}`}
              className="space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-medium text-muted-foreground">
                    Q{index + 1}
                  </span>
                  <Badge variant="default" className="font-normal">
                    {QUIZ_ROLE_LABELS[answer.role]}
                  </Badge>
                  <Badge variant="muted" className="font-normal">
                    {QUIZ_THEME_LABELS[answer.theme]}
                  </Badge>
                  <Badge variant="muted" className="font-normal">
                    {QUIZ_FORMAT_LABELS[answer.format]}
                  </Badge>
                </div>
              </div>

              <div className="space-y-1.5">
                {answer.contextSnapshot && (
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {answer.contextSnapshot}
                  </p>
                )}
                <p className="text-sm font-medium leading-snug">
                  {answer.promptSnapshot}
                </p>
              </div>

              <div className="rounded-lg bg-muted/50 px-3.5 py-2.5">
                <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  Your Answer
                </p>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                  {answer.displayValue}
                </p>
              </div>

              {answer.feedbackSnapshot && (
                <QuizFeedbackPanel
                  feedback={answer.feedbackSnapshot}
                  selectedValue={answer.value}
                />
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
}
