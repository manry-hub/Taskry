import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { QuizQuestionFeedback } from "@/types/quiz";

interface QuizFeedbackPanelProps {
  feedback: QuizQuestionFeedback;
  selectedValue?: string;
}

/**
 * Displays the recommended perspective plus Good/Bad trade-offs for each
 * choice (single_choice / yes_no) or general guidance (short_text / long_text).
 */
export function QuizFeedbackPanel({
  feedback,
  selectedValue,
}: QuizFeedbackPanelProps) {
  return (
    <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-3.5 sm:p-4">
      <div className="space-y-1">
        <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          Recommended Perspective
        </p>
        <p className="text-sm leading-relaxed text-foreground">
          {feedback.recommended}
        </p>
      </div>

      {feedback.choiceBreakdown && feedback.choiceBreakdown.length > 0 ? (
        <div className="space-y-2 border-t border-border pt-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            Option-by-Option Trade-offs
          </p>
          <div className="space-y-2">
            {feedback.choiceBreakdown.map((item) => {
              const isSelected = selectedValue === item.optionId;
              return (
                <div
                  key={item.optionId}
                  className={cn(
                    "space-y-1.5 rounded-lg border p-3 text-xs",
                    isSelected
                      ? "border-foreground bg-card"
                      : "border-border bg-background/60",
                  )}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-foreground">
                      {item.label}
                    </span>
                    {isSelected && (
                      <Badge variant="default" className="text-[10px]">
                        Your choice
                      </Badge>
                    )}
                  </div>
                  <p className="leading-relaxed text-foreground/90">
                    <span className="font-medium text-emerald-700 dark:text-emerald-400">
                      Good:
                    </span>{" "}
                    {item.good}
                  </p>
                  <p className="leading-relaxed text-foreground/90">
                    <span className="font-medium text-amber-700 dark:text-amber-400">
                      Bad:
                    </span>{" "}
                    {item.bad}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid gap-2 border-t border-border pt-3 sm:grid-cols-2">
          <div className="space-y-1 rounded-lg border border-border bg-background/60 p-3 text-xs">
            <p className="font-medium text-emerald-700 dark:text-emerald-400">
              Good
            </p>
            <p className="leading-relaxed text-foreground/90">
              {feedback.good}
            </p>
          </div>
          <div className="space-y-1 rounded-lg border border-border bg-background/60 p-3 text-xs">
            <p className="font-medium text-amber-700 dark:text-amber-400">
              Bad / Watch Out
            </p>
            <p className="leading-relaxed text-foreground/90">{feedback.bad}</p>
          </div>
        </div>
      )}
    </div>
  );
}
