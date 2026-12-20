"use client";

import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { QuizFeedbackPanel } from "@/components/quiz/quiz-feedback-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  QUIZ_FORMAT_LABELS,
  QUIZ_ROLE_LABELS,
  QUIZ_THEME_LABELS,
} from "@/lib/quiz/catalog";
import { cn } from "@/lib/utils";
import {
  getSessionQuestion,
  isQuizAnswerValid,
  LONG_TEXT_MAX_LENGTH,
  SHORT_TEXT_MAX_LENGTH,
} from "@/lib/utils/quiz";
import type {
  QuizAnswerRecord,
  QuizDefinition,
  QuizSession,
} from "@/types/quiz";

interface QuizPlayerProps {
  quiz: QuizDefinition;
  session: QuizSession;
  onSubmitAnswer: (value: string) => QuizAnswerRecord | null;
  onFinishRecap: () => void;
  onSaveAndExit: () => void;
}

export function QuizPlayer({
  quiz,
  session,
  onSubmitAnswer,
  onFinishRecap,
  onSaveAndExit,
}: QuizPlayerProps) {
  const [draftValue, setDraftValue] = useState("");
  const [submittedRecord, setSubmittedRecord] =
    useState<QuizAnswerRecord | null>(null);
  const [exitDialogOpen, setExitDialogOpen] = useState(false);

  const total = session.totalQuestions;
  const activeQuestion = getSessionQuestion(session, quiz);
  const showingFeedback = submittedRecord !== null;
  const displayNumber = showingFeedback
    ? Math.min(session.answers.length, total)
    : session.currentQuestionIndex + 1;
  const progressPercent = Math.round((displayNumber / total) * 100);
  const isFinished = session.status === "completed";

  if (!showingFeedback && !activeQuestion) {
    return null;
  }

  const canSubmit = activeQuestion
    ? isQuizAnswerValid(activeQuestion, draftValue)
    : false;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    const saved = onSubmitAnswer(draftValue);
    if (saved) {
      setDraftValue("");
      setSubmittedRecord(saved);
    }
  };

  const handleNext = () => {
    setSubmittedRecord(null);
    if (isFinished) {
      onFinishRecap();
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setExitDialogOpen(true)}
          className="-ml-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          Save &amp; Exit
        </Button>

        <span className="text-xs font-medium text-muted-foreground">
          Question {displayNumber} of {total}
        </span>
      </div>

      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={displayNumber}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-label="Quiz progress"
      >
        <div
          className="h-full rounded-full bg-foreground transition-[width] duration-200"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {showingFeedback ? (
        <div className="space-y-5 rounded-xl border border-border bg-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default">
              {QUIZ_ROLE_LABELS[submittedRecord.role]}
            </Badge>
            <Badge variant="muted">
              {QUIZ_THEME_LABELS[submittedRecord.theme]}
            </Badge>
            <Badge variant="muted">
              {QUIZ_FORMAT_LABELS[submittedRecord.format]}
            </Badge>
          </div>

          <div className="space-y-2">
            {submittedRecord.contextSnapshot && (
              <p className="text-xs leading-relaxed text-muted-foreground">
                {submittedRecord.contextSnapshot}
              </p>
            )}
            <h2 className="text-base font-medium leading-snug tracking-tight">
              {submittedRecord.promptSnapshot}
            </h2>
          </div>

          <div className="rounded-lg bg-muted/50 px-3.5 py-2.5">
            <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              Your Answer
            </p>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
              {submittedRecord.displayValue}
            </p>
          </div>

          {submittedRecord.feedbackSnapshot && (
            <QuizFeedbackPanel
              feedback={submittedRecord.feedbackSnapshot}
              selectedValue={submittedRecord.value}
            />
          )}

          <div className="flex justify-end border-t border-border pt-4">
            <Button type="button" onClick={handleNext}>
              {isFinished ? "Finish & View Recap" : "Next Question"}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        activeQuestion && (
          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-xl border border-border bg-card p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default">
                {QUIZ_ROLE_LABELS[activeQuestion.role]}
              </Badge>
              <Badge variant="muted">
                {QUIZ_THEME_LABELS[activeQuestion.theme]}
              </Badge>
              <Badge variant="muted">
                {QUIZ_FORMAT_LABELS[activeQuestion.format]}
              </Badge>
            </div>

            <div className="space-y-3">
              {activeQuestion.context && (
                <p className="rounded-lg bg-muted/50 p-3.5 text-sm leading-relaxed text-muted-foreground">
                  {activeQuestion.context}
                </p>
              )}
              <h2 className="text-lg font-medium leading-snug tracking-tight">
                {activeQuestion.prompt}
              </h2>
            </div>

            {activeQuestion.format === "single_choice" &&
              activeQuestion.options && (
                <div
                  className="space-y-2"
                  role="radiogroup"
                  aria-label={activeQuestion.prompt}
                >
                  {activeQuestion.options.map((option) => {
                    const selected = draftValue === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setDraftValue(option.id)}
                        className={cn(
                          "flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          selected
                            ? "border-foreground bg-muted/70 text-foreground"
                            : "border-border bg-background text-foreground hover:bg-muted/40",
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                            selected
                              ? "border-foreground bg-foreground"
                              : "border-muted-foreground/50",
                          )}
                          aria-hidden="true"
                        >
                          {selected && (
                            <span className="h-1.5 w-1.5 rounded-full bg-background" />
                          )}
                        </span>
                        <span className="leading-relaxed">{option.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

            {activeQuestion.format === "yes_no" && (
              <div
                className="grid grid-cols-2 gap-3"
                role="radiogroup"
                aria-label={activeQuestion.prompt}
              >
                {(
                  [
                    { id: "yes", label: "Yes" },
                    { id: "no", label: "No" },
                  ] as const
                ).map((choice) => {
                  const selected = draftValue === choice.id;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setDraftValue(choice.id)}
                      className={cn(
                        "rounded-lg border px-4 py-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        selected
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-background text-foreground hover:bg-muted/40",
                      )}
                    >
                      {choice.label}
                    </button>
                  );
                })}
              </div>
            )}

            {activeQuestion.format === "short_text" && (
              <div className="space-y-2">
                <Input
                  value={draftValue}
                  onChange={(event) => setDraftValue(event.target.value)}
                  maxLength={SHORT_TEXT_MAX_LENGTH}
                  placeholder="Write your short answer..."
                  autoFocus
                />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Required — submit to see the feedback breakdown.</span>
                  <span>
                    {draftValue.length}/{SHORT_TEXT_MAX_LENGTH}
                  </span>
                </div>
              </div>
            )}

            {activeQuestion.format === "long_text" && (
              <div className="space-y-2">
                <Textarea
                  value={draftValue}
                  onChange={(event) => setDraftValue(event.target.value)}
                  maxLength={LONG_TEXT_MAX_LENGTH}
                  rows={5}
                  placeholder="Explain your reasoning and perspective..."
                  autoFocus
                />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Required — submit to see the feedback breakdown.</span>
                  <span>
                    {draftValue.length}/{LONG_TEXT_MAX_LENGTH}
                  </span>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground">
                Submitting shows the recommended perspective and Good/Bad
                trade-offs.
              </p>
              <Button type="submit" disabled={!canSubmit} className="sm:w-auto">
                Submit Answer
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </form>
        )
      )}

      <Dialog
        open={exitDialogOpen}
        onClose={() => setExitDialogOpen(false)}
        title="Save progress and leave?"
        description={`Your ${session.answers.length} answered ${
          session.answers.length === 1 ? "question is" : "questions are"
        } saved in your history as In Progress so you can resume later.`}
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setExitDialogOpen(false)}
          >
            Keep Playing
          </Button>
          <Button
            type="button"
            onClick={() => {
              setExitDialogOpen(false);
              onSaveAndExit();
            }}
          >
            Save &amp; Exit
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
