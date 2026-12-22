"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { TaskCard } from "@/components/tasks/task-card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  formatDayHeader,
  getTodayIsoDate,
  isTaskOnDate,
} from "@/lib/utils/dates";
import { sortTasksWithCompletedLast } from "@/lib/utils/settings-effects";
import type { Task, TimeFormat } from "@/types/taskry";

interface WeeklyBoardProps {
  weekDays: string[];
  tasks: Task[];
  calendarColumns?: number;
  moveCompletedToBottom?: boolean;
  moveCompletedSubtasksToBottom?: boolean;
  timeFormat?: TimeFormat;
  onCreateTask: (input: { title: string; date: string }) => void;
  onToggleComplete: (taskId: string) => void;
  onToggleSubtask?: (taskId: string, subtaskId: string) => void;
  onEditTask: (task: Task) => void;
  onDuplicateTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onMoveTask: (
    taskId: string,
    targetDate: string | null,
    targetIndex?: number,
  ) => void;
}

interface DayColumnProps {
  dateIso: string;
  isToday: boolean;
  tasks: Task[];
  timeFormat: TimeFormat;
  moveCompletedSubtasksToBottom: boolean;
  onCreateTask: (input: { title: string; date: string }) => void;
  onToggleComplete: (taskId: string) => void;
  onToggleSubtask?: (taskId: string, subtaskId: string) => void;
  onEditTask: (task: Task) => void;
  onDuplicateTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
}

function DayColumn({
  dateIso,
  isToday,
  tasks,
  timeFormat,
  moveCompletedSubtasksToBottom,
  onCreateTask,
  onToggleComplete,
  onToggleSubtask,
  onEditTask,
  onDuplicateTask,
  onDeleteTask,
}: DayColumnProps) {
  const [draftTitle, setDraftTitle] = useState("");
  const { setNodeRef, isOver } = useDroppable({
    id: `day:${dateIso}`,
    data: { dateIso },
  });

  const { weekday, dayNumber, monthShort } = formatDayHeader(dateIso);
  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = tasks.length - completedCount;

  const handleQuickAdd = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draftTitle.trim()) return;
    onCreateTask({ title: draftTitle.trim(), date: dateIso });
    setDraftTitle("");
  };

  return (
    <section
      ref={setNodeRef}
      aria-label={`${weekday} ${monthShort} ${dayNumber}`}
      className={cn(
        "flex min-h-[380px] min-w-[260px] flex-1 flex-col rounded-lg border border-border bg-card/40 p-3 transition-colors lg:min-w-0",
        isToday && "border-primary/50 bg-card",
        isOver && "border-primary bg-accent/40",
      )}
    >
      <header className="mb-3 flex items-center justify-between border-b border-border pb-2">
        <div className="flex items-baseline gap-1.5">
          <span
            className={cn(
              "text-sm font-semibold",
              isToday ? "text-primary" : "text-foreground",
            )}
          >
            {weekday}
          </span>
          <span className="text-xs text-muted-foreground">
            {monthShort} {dayNumber}
          </span>
        </div>
        <span className="text-[11px] text-muted-foreground">
          {pendingCount} open · {completedCount} done
        </span>
      </header>

      <SortableContext
        items={tasks.filter((t) => t.date === dateIso).map((t) => t.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex-1 space-y-2">
          {tasks.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">
              No tasks scheduled
            </p>
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={`${dateIso}:${task.id}`}
                task={task}
                timeFormat={timeFormat}
                sortable={task.date === dateIso}
                showSubtasks
                moveCompletedSubtasksToBottom={moveCompletedSubtasksToBottom}
                onToggleComplete={onToggleComplete}
                onToggleSubtask={onToggleSubtask}
                onEdit={onEditTask}
                onDuplicate={onDuplicateTask}
                onDelete={onDeleteTask}
              />
            ))
          )}
        </div>
      </SortableContext>

      <form onSubmit={handleQuickAdd} className="mt-3 flex items-center gap-1.5">
        <Input
          value={draftTitle}
          onChange={(e) => setDraftTitle(e.target.value)}
          placeholder="Add task..."
          aria-label={`Add task for ${dateIso}`}
          className="h-8 text-xs"
        />
        <button
          type="submit"
          aria-label={`Submit task for ${dateIso}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </form>
    </section>
  );
}

/** Seven-day Monday-to-Sunday weekly planner board with dnd-kit drag-and-drop. */
export function WeeklyBoard({
  weekDays,
  tasks,
  calendarColumns = 7,
  moveCompletedToBottom = true,
  moveCompletedSubtasksToBottom = true,
  timeFormat = "24h",
  onCreateTask,
  onToggleComplete,
  onToggleSubtask,
  onEditTask,
  onDuplicateTask,
  onDeleteTask,
  onMoveTask,
}: WeeklyBoardProps) {
  const todayIso = getTodayIsoDate();
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const activeTask = activeTaskId
    ? tasks.find((task) => task.id === activeTaskId) ?? null
    : null;

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 180, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveTaskId(String(event.active.id));
  };

  const handleDragCancel = () => {
    setActiveTaskId(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTaskId(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    if (overId.startsWith("day:")) {
      const targetDate = overId.replace("day:", "");
      onMoveTask(activeId, targetDate);
      return;
    }

    const overTask = tasks.find((t) => t.id === overId);
    if (!overTask) return;

    const targetDayTasks = tasks
      .filter((t) => t.date === overTask.date && t.id !== activeId)
      .sort((a, b) => a.position - b.position);
    const targetIndex = targetDayTasks.findIndex((t) => t.id === overId);

    onMoveTask(
      activeId,
      overTask.date,
      targetIndex === -1 ? targetDayTasks.length : targetIndex,
    );
  };

  const colClassMap: Record<number, string> = {
    1: "lg:grid-cols-1",
    2: "lg:grid-cols-2",
    3: "lg:grid-cols-3",
    4: "lg:grid-cols-4",
    5: "lg:grid-cols-5",
    6: "lg:grid-cols-6",
    7: "lg:grid-cols-7",
  };
  const desktopGridClass = colClassMap[calendarColumns] ?? "lg:grid-cols-7";

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragCancel={handleDragCancel}
      onDragEnd={handleDragEnd}
    >
      <div
        className={cn(
          "flex w-full gap-3 overflow-x-auto pb-2 lg:grid lg:overflow-x-visible",
          desktopGridClass,
        )}
      >
        {weekDays.map((dateIso) => {
          const dayTasks = sortTasksWithCompletedLast(
            tasks.filter((t) => isTaskOnDate(t, dateIso)),
            moveCompletedToBottom,
          );

          return (
            <DayColumn
              key={dateIso}
              dateIso={dateIso}
              isToday={dateIso === todayIso}
              tasks={dayTasks}
              timeFormat={timeFormat}
              moveCompletedSubtasksToBottom={moveCompletedSubtasksToBottom}
              onCreateTask={onCreateTask}
              onToggleComplete={onToggleComplete}
              onToggleSubtask={onToggleSubtask}
              onEditTask={onEditTask}
              onDuplicateTask={onDuplicateTask}
              onDeleteTask={onDeleteTask}
            />
          );
        })}
      </div>
      <DragOverlay>
        {activeTask ? (
          <div className="rotate-1 opacity-95 shadow-lg">
            <TaskCard
              task={activeTask}
              sortable={false}
              timeFormat={timeFormat}
              moveCompletedSubtasksToBottom={moveCompletedSubtasksToBottom}
              onToggleComplete={onToggleComplete}
              onToggleSubtask={onToggleSubtask}
              onEdit={onEditTask}
              onDuplicate={onDuplicateTask}
              onDelete={onDeleteTask}
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
