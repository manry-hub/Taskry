"use client";

import { Check, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { sortSubtasksWithCompletedLast } from "@/lib/utils/settings-effects";
import type { Subtask } from "@/types/taskry";

interface TaskSubtasksEditorProps {
  subtasks: Subtask[];
  newSubtaskTitle: string;
  moveCompletedSubtasksToBottom: boolean;
  onNewSubtaskTitleChange: (value: string) => void;
  onAddSubtask: () => void;
  onToggleSubtask: (subtaskId: string) => void;
  onDeleteSubtask: (subtaskId: string) => void;
}

/** Subtask checklist and creation controls for TaskEditorDialog. */
export function TaskSubtasksEditor({
  subtasks,
  newSubtaskTitle,
  moveCompletedSubtasksToBottom,
  onNewSubtaskTitleChange,
  onAddSubtask,
  onToggleSubtask,
  onDeleteSubtask,
}: TaskSubtasksEditorProps) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
        Subtasks ({subtasks.filter((s) => s.completed).length}/{subtasks.length})
      </label>
      <div className="space-y-1.5">
        {sortSubtasksWithCompletedLast(
          subtasks,
          moveCompletedSubtasksToBottom,
        ).map((sub) => (
          <div
            key={sub.id}
            className="flex items-center gap-2 rounded-md border border-border px-2.5 py-1.5"
          >
            <button
              type="button"
              role="checkbox"
              aria-checked={sub.completed}
              onClick={() => onToggleSubtask(sub.id)}
              className={cn(
                "flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border",
                sub.completed
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-muted-foreground/50",
              )}
            >
              {sub.completed ? <Check className="h-3 w-3" /> : null}
            </button>
            <span
              className={cn(
                "flex-1 text-sm",
                sub.completed && "line-through text-muted-foreground",
              )}
            >
              {sub.title}
            </span>
            <button
              type="button"
              aria-label={`Delete subtask ${sub.title}`}
              onClick={() => onDeleteSubtask(sub.id)}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        <Input
          placeholder="Add subtask..."
          value={newSubtaskTitle}
          onChange={(e) => onNewSubtaskTitleChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onAddSubtask();
            }
          }}
        />
        <Button type="button" variant="outline" onClick={onAddSubtask}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
