"use client";

import { useState } from "react";
import { ArrowLeft, Eye, Play, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { formatQuizTimestamp } from "@/lib/utils/quiz";
import type { QuizSession } from "@/types/quiz";

interface QuizHistoryListProps {
  sessions: QuizSession[];
  onBackToCatalog: () => void;
  onViewSession: (session: QuizSession) => void;
  onResumeSession: (session: QuizSession) => void;
  onDeleteSession: (sessionId: string) => void;
}

export function QuizHistoryList({
  sessions,
  onBackToCatalog,
  onViewSession,
  onResumeSession,
  onDeleteSession,
}: QuizHistoryListProps) {
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBackToCatalog}
          className="-ml-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          Back to Quiz
        </Button>
      </div>

      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight">Quiz History</h1>
        <p className="text-sm text-muted-foreground">
          Review your completed decision recaps or continue any saved session
          in progress.
        </p>
      </div>

      {sessions.length === 0 ? (
        <div className="space-y-3 rounded-xl border border-dashed border-border p-10 text-center">
          <p className="text-sm text-muted-foreground">
            No quiz sessions saved yet. Start a quiz to record your first
            decision recap.
          </p>
          <Button size="sm" onClick={onBackToCatalog}>
            Browse Quiz
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => {
            const isCompleted = session.status === "completed";
            const timestamp = session.completedAt ?? session.updatedAt;

            return (
              <article
                key={session.id}
                className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-sm font-semibold">
                      {session.quizTitle}
                    </h2>
                    <Badge variant={isCompleted ? "default" : "muted"}>
                      {isCompleted ? "Completed" : "In Progress"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formatQuizTimestamp(timestamp)} · {session.answers.length}/
                    {session.totalQuestions} answered
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {!isCompleted && (
                    <Button
                      size="sm"
                      onClick={() => onResumeSession(session)}
                    >
                      <Play className="mr-1.5 h-3.5 w-3.5" />
                      Resume
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onViewSession(session)}
                  >
                    <Eye className="mr-1.5 h-3.5 w-3.5" />
                    {isCompleted ? "View Recap" : "Preview"}
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Delete ${session.quizTitle} session`}
                    onClick={() => setDeleteTargetId(session.id)}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Dialog
        open={deleteTargetId !== null}
        onClose={() => setDeleteTargetId(null)}
        title="Delete quiz session?"
        description="This permanently removes the saved recap and answers from your personal history."
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setDeleteTargetId(null)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              if (deleteTargetId) {
                onDeleteSession(deleteTargetId);
              }
              setDeleteTargetId(null);
            }}
          >
            Delete
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
