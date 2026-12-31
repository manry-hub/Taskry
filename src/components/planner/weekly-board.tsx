"use client";

import { useEffect, useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCorners,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { TaskCard } from "@/components/tasks/task-card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { addDaysIso, formatDayHeader, getTodayIsoDate } from "@/lib/utils/dates";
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
  onShiftWeek?: (deltaDays: number) => void;
}

const WEEK_FLIP_INITIAL_DELAY_MS = 650;
const WEEK_FLIP_REPEAT_INTERVAL_MS = 1000;

const weekFirstCollisionDetection: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args);
  const weekHit = pointerCollisions.find(
    (c) => c.id === "week:prev" || c.id === "week:next",
  );
  if (weekHit) return [weekHit];
  return closestCorners(args);
};

function useIsDesktopBoard(): boolean {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isDesktop;
}

function WeekEdgeDropZone({
  direction,
  active,
  variant = "edge",
}: {
  direction: "prev" | "next";
  active: boolean;
  variant?: "edge" | "bar";
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `week:${direction}`,
  });
  const isPrev = direction === "prev";
  const Icon = isPrev ? ChevronLeft : ChevronRight;
  const label = isPrev ? "Prev week" : "Next week";

  if (variant === "bar") {
    return (
      <div
        ref={setNodeRef}
        aria-hidden={!active}
        aria-label={`Drop to move task to ${isPrev ? "previous" : "next"} week`}
        className={cn(
          "flex h-12 items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-3 text-xs font-medium shadow-lg transition-all duration-150",
          isOver
            ? "scale-[1.02] border-primary bg-primary text-primary-foreground"
            : "border-primary/50 bg-popover/95 text-foreground backdrop-blur-xs",
        )}
      >
        {isPrev ? <Icon className="h-4 w-4 shrink-0" /> : null}
        <span>{label}</span>
        {!isPrev ? <Icon className="h-4 w-4 shrink-0" /> : null}
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      aria-hidden={!active}
      aria-label={`Drop to move task to ${isPrev ? "previous" : "next"} week`}
      className={cn(
        "absolute inset-y-0 z-40 flex w-14 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed text-center transition-all duration-150",
        isPrev ? "-left-3" : "-right-3",
        active
          ? isOver
            ? "border-primary bg-primary/20 text-primary opacity-100 shadow-md"
            : "border-primary/40 bg-background/85 text-muted-foreground opacity-100 backdrop-blur-xs"
          : "pointer-events-none border-transparent opacity-0",
      )}
    >
      <Icon className="h-5 w-5" />
      <span className="px-1 text-[10px] font-medium leading-tight">
        {label}
      </span>
    </div>
  );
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
        items={tasks.map((t) => t.id)}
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
                key={task.id}
                task={task}
                timeFormat={timeFormat}
                sortable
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
  onShiftWeek,
}: WeeklyBoardProps) {
  const todayIso = getTodayIsoDate();
  const isDesktop = useIsDesktopBoard();
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [overWeekZone, setOverWeekZone] = useState<"prev" | "next" | null>(
    null,
  );
  const activeTask = activeTaskId
    ? tasks.find((task) => task.id === activeTaskId) ?? null
    : null;

  useEffect(() => {
    if (!activeTaskId || !overWeekZone || !onShiftWeek) return;
    const delta = overWeekZone === "prev" ? -7 : 7;
    let intervalId: number | undefined;
    const timeoutId = window.setTimeout(() => {
      onShiftWeek(delta);
      intervalId = window.setInterval(() => {
        onShiftWeek(delta);
      }, WEEK_FLIP_REPEAT_INTERVAL_MS);
    }, WEEK_FLIP_INITIAL_DELAY_MS);

    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId !== undefined) {
        window.clearInterval(intervalId);
      }
    };
  }, [activeTaskId, overWeekZone, onShiftWeek]);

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
    setOverWeekZone(null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const overId = event.over ? String(event.over.id) : null;
    if (overId === "week:prev") {
      setOverWeekZone("prev");
    } else if (overId === "week:next") {
      setOverWeekZone("next");
    } else {
      setOverWeekZone(null);
    }
  };

  const handleDragCancel = () => {
    setActiveTaskId(null);
    setOverWeekZone(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    const currentActiveTask = tasks.find(
      (task) => task.id === String(active.id),
    );
    setActiveTaskId(null);
    setOverWeekZone(null);
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    if (overId === "week:prev" || overId === "week:next") {
      const delta = overId === "week:prev" ? -7 : 7;
      const targetDate = currentActiveTask?.date
        ? addDaysIso(currentActiveTask.date, delta)
        : null;
      if (targetDate) {
        onMoveTask(activeId, targetDate);
        onShiftWeek?.(delta);
      }
      return;
    }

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
      collisionDetection={weekFirstCollisionDetection}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragCancel={handleDragCancel}
      onDragEnd={handleDragEnd}
    >
      <div className="relative">
        {onShiftWeek && isDesktop ? (
          <>
            <WeekEdgeDropZone
              direction="prev"
              active={Boolean(activeTaskId)}
              variant="edge"
            />
            <WeekEdgeDropZone
              direction="next"
              active={Boolean(activeTaskId)}
              variant="edge"
            />
          </>
        ) : null}
        <div
          className={cn(
            "flex w-full gap-3 overflow-x-auto pb-2 lg:grid lg:overflow-x-visible",
            desktopGridClass,
          )}
        >
          {weekDays.map((dateIso) => {
            const dayTasks = sortTasksWithCompletedLast(
              tasks.filter((t) => t.date === dateIso),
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
        {onShiftWeek && !isDesktop ? (
          <div
            aria-hidden={!activeTaskId}
            className={cn(
              "fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 grid grid-cols-2 gap-2 transition-all duration-150",
              activeTaskId
                ? "translate-y-0 opacity-100"
                : "pointer-events-none translate-y-3 opacity-0",
            )}
          >
            <WeekEdgeDropZone
              direction="prev"
              active={Boolean(activeTaskId)}
              variant="bar"
            />
            <WeekEdgeDropZone
              direction="next"
              active={Boolean(activeTaskId)}
              variant="bar"
            />
          </div>
        ) : null}
      </div>
      <DragOverlay zIndex={60}>
        {activeTask ? (
          <div className="pointer-events-none rotate-1 rounded-md bg-card shadow-xl ring-1 ring-border">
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
