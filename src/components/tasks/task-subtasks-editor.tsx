"use client";

import { useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Check,
  GripVertical,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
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
  onEditSubtask: (subtaskId: string, title: string) => void;
  onReorderSubtasks: (nextSubtasks: Subtask[]) => void;
  onDeleteSubtask: (subtaskId: string) => void;
}

interface SortableSubtaskRowProps {
  subtask: Subtask;
  isEditing: boolean;
  editingTitle: string;
  onStartEdit: (subtask: Subtask) => void;
  onEditingTitleChange: (value: string) => void;
  onCommitEdit: () => void;
  onCancelEdit: () => void;
  onToggle: (subtaskId: string) => void;
  onDelete: (subtaskId: string) => void;
}

function SortableSubtaskRow({
  subtask,
  isEditing,
  editingTitle,
  onStartEdit,
  onEditingTitleChange,
  onCommitEdit,
  onCancelEdit,
  onToggle,
  onDelete,
}: SortableSubtaskRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: subtask.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1.5 transition-colors",
        isDragging && "z-20 border-primary/50 opacity-80 shadow-md",
      )}
    >
      <button
        type="button"
        aria-label={`Reorder subtask ${subtask.title}`}
        title="Drag to reorder"
        {...attributes}
        {...listeners}
        className="flex h-6 w-5 shrink-0 cursor-grab touch-none items-center justify-center rounded text-muted-foreground/70 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
      >
        <GripVertical className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        role="checkbox"
        aria-checked={subtask.completed}
        aria-label={`Mark subtask ${subtask.title} as ${subtask.completed ? "incomplete" : "complete"}`}
        onClick={() => onToggle(subtask.id)}
        className={cn(
          "flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          subtask.completed
            ? "border-primary bg-primary text-primary-foreground"
            : "border-muted-foreground/50 hover:border-primary",
        )}
      >
        {subtask.completed ? <Check className="h-3 w-3" /> : null}
      </button>

      {isEditing ? (
        <div className="flex min-w-0 flex-1 items-center gap-1">
          <Input
            autoFocus
            value={editingTitle}
            aria-label="Edit subtask title"
            onChange={(e) => onEditingTitleChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onCommitEdit();
              } else if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                onCancelEdit();
              }
            }}
            className="h-7 min-w-0 flex-1 text-sm"
          />
          <button
            type="button"
            aria-label="Save subtask title"
            onClick={onCommitEdit}
            className="rounded p-1 text-emerald-600 hover:bg-emerald-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-emerald-400"
          >
            <Check className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Cancel editing subtask"
            onClick={onCancelEdit}
            className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <>
          <span
            onDoubleClick={() => onStartEdit(subtask)}
            title="Double-click or press edit to rename"
            className={cn(
              "min-w-0 flex-1 break-words text-sm",
              subtask.completed && "line-through text-muted-foreground",
            )}
          >
            {subtask.title}
          </span>
          <button
            type="button"
            aria-label={`Edit subtask ${subtask.title}`}
            onClick={() => onStartEdit(subtask)}
            className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label={`Delete subtask ${subtask.title}`}
            onClick={() => onDelete(subtask.id)}
            className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </>
      )}
    </div>
  );
}

/** Reindexes subtask position values sequentially starting at 0. */
export function reindexSubtasks(subtasks: Subtask[]): Subtask[] {
  return subtasks.map((sub, index) =>
    sub.position === index ? sub : { ...sub, position: index },
  );
}

/**
 * Computes the reordered subtask list for a drag-and-drop move.
 * When `respectCompletedGroup` is true, reordering is constrained within the
 * active or completed group so items never visually snap back on drop.
 */
export function reorderSubtasksById(
  subtasks: Subtask[],
  activeId: string,
  overId: string,
  respectCompletedGroup: boolean,
  nowIso: string = new Date().toISOString(),
): Subtask[] {
  if (activeId === overId) return subtasks;

  const sorted = sortSubtasksWithCompletedLast(subtasks, respectCompletedGroup);
  const oldIndex = sorted.findIndex((s) => s.id === activeId);
  const newIndex = sorted.findIndex((s) => s.id === overId);
  if (oldIndex === -1 || newIndex === -1) return subtasks;

  if (
    respectCompletedGroup &&
    sorted[oldIndex].completed !== sorted[newIndex].completed
  ) {
    return subtasks;
  }

  const moved = arrayMove(sorted, oldIndex, newIndex);
  return moved.map((sub, index) => ({
    ...sub,
    position: index,
    updatedAt: sub.position === index ? sub.updatedAt : nowIso,
  }));
}

/** Subtask checklist with inline editing, drag-and-drop reordering, and creation controls. */
export function TaskSubtasksEditor({
  subtasks,
  newSubtaskTitle,
  moveCompletedSubtasksToBottom,
  onNewSubtaskTitleChange,
  onAddSubtask,
  onToggleSubtask,
  onEditSubtask,
  onReorderSubtasks,
  onDeleteSubtask,
}: TaskSubtasksEditorProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const displayedSubtasks = sortSubtasksWithCompletedLast(
    subtasks,
    moveCompletedSubtasksToBottom,
  );
  const openSubtasks = moveCompletedSubtasksToBottom
    ? displayedSubtasks.filter((s) => !s.completed)
    : displayedSubtasks;
  const completedSubtasks = moveCompletedSubtasksToBottom
    ? displayedSubtasks.filter((s) => s.completed)
    : [];

  const handleStartEdit = (subtask: Subtask) => {
    setEditingId(subtask.id);
    setEditingTitle(subtask.title);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingTitle("");
  };

  const handleCommitEdit = () => {
    if (!editingId) return;
    const trimmed = editingTitle.trim();
    if (trimmed) {
      onEditSubtask(editingId, trimmed);
    }
    setEditingId(null);
    setEditingTitle("");
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const reordered = reorderSubtasksById(
      subtasks,
      String(active.id),
      String(over.id),
      moveCompletedSubtasksToBottom,
    );
    if (reordered !== subtasks) {
      onReorderSubtasks(reordered);
    }
  };

  const renderRow = (sub: Subtask) => (
    <SortableSubtaskRow
      key={sub.id}
      subtask={sub}
      isEditing={editingId === sub.id}
      editingTitle={editingTitle}
      onStartEdit={handleStartEdit}
      onEditingTitleChange={setEditingTitle}
      onCommitEdit={handleCommitEdit}
      onCancelEdit={handleCancelEdit}
      onToggle={onToggleSubtask}
      onDelete={(id) => {
        if (editingId === id) handleCancelEdit();
        onDeleteSubtask(id);
      }}
    />
  );

  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
        Subtasks ({subtasks.filter((s) => s.completed).length}/{subtasks.length})
      </label>

      {subtasks.length > 0 ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <div className="space-y-1.5">
            <SortableContext
              items={openSubtasks.map((s) => s.id)}
              strategy={verticalListSortingStrategy}
            >
              {openSubtasks.map(renderRow)}
            </SortableContext>

            {completedSubtasks.length > 0 ? (
              <SortableContext
                items={completedSubtasks.map((s) => s.id)}
                strategy={verticalListSortingStrategy}
              >
                {completedSubtasks.map(renderRow)}
              </SortableContext>
            ) : null}
          </div>
        </DndContext>
      ) : null}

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
