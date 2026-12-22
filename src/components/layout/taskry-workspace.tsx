"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FileText,
  Menu,
  MessageSquareQuote,
  Settings,
  X,
} from "lucide-react";
import { NotesView } from "@/components/notes/notes-view";
import { ConflictDialog } from "@/components/planner/conflict-dialog";
import { HeaderCalendarPopover } from "@/components/planner/header-calendar-popover";
import { HeaderSearchBox } from "@/components/planner/header-search-box";
import { StatsTasksDialog } from "@/components/planner/stats-tasks-dialog";
import { WeeklyBoard } from "@/components/planner/weekly-board";
import { PomodoroTimer } from "@/components/pomodoro/pomodoro-timer";
import { QuizView } from "@/components/quiz/quiz-view";
import { SettingsView } from "@/components/settings/settings-view";
import { TaskEditorDialog } from "@/components/tasks/task-editor-dialog";
import { Button } from "@/components/ui/button";
import { useTaskry, type WorkspaceView } from "@/hooks/use-taskry";
import { cn } from "@/lib/utils";
import {
  addDaysIso,
  getTodayIsoDate,
  getWeekDays,
} from "@/lib/utils/dates";
import {
  computeProductivityStats,
  type TaskStatsFilter,
} from "@/lib/utils/overview";
import type { Task } from "@/types/taskry";

/** Primary Taskry application shell with header navigation, planner, and floating Pomodoro. */
export function TaskryWorkspace() {
  const {
    document,
    syncStatus,
    conflict,
    createTask,
    updateTask,
    deleteTask,
    deleteRecurringSeries,
    duplicateTask,
    toggleTaskCompleted,
    toggleSubtaskCompleted,
    moveTaskToDateAndOrder,
    updateSettings,
    clearAllData,
    createNote,
    updateNote,
    deleteNote,
    toggleNotePinned,
    saveQuizSession,
    deleteQuizSession,
    importDocument,
    resolveConflict,
  } = useTaskry();

  const [activeView, setActiveView] = useState<WorkspaceView>("week");
  const [weekAnchor, setWeekAnchor] = useState<string>(() => getTodayIsoDate());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statsFilter, setStatsFilter] = useState<TaskStatsFilter | null>(null);

  const todayIso = getTodayIsoDate();
  const weekDays = useMemo(
    () => getWeekDays(weekAnchor, document.settings.weekStartsOn),
    [weekAnchor, document.settings.weekStartsOn],
  );

  const stats = useMemo(
    () => computeProductivityStats(document.tasks, todayIso, weekDays),
    [document.tasks, todayIso, weekDays],
  );

  const editingTask: Task | null =
    editingTaskId
      ? (document.tasks.find((t) => t.id === editingTaskId) ?? null)
      : null;

  const effectiveView: WorkspaceView =
    activeView === "week" && !document.settings.showCalendar
      ? "notes"
      : activeView;

  const navItems: Array<{
    id: WorkspaceView;
    label: string;
    icon: typeof CalendarDays;
  }> = [
    ...(document.settings.showCalendar
      ? [{ id: "week" as const, label: "My Week", icon: CalendarDays }]
      : []),
    { id: "notes", label: "Notes", icon: FileText },
    { id: "quiz", label: "Quiz", icon: MessageSquareQuote },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const renderMainContent = () => {
    if (effectiveView === "settings") {
      return (
        <SettingsView
          document={document}
          onUpdateSettings={updateSettings}
          onImportDocument={importDocument}
          onClearData={clearAllData}
        />
      );
    }

    if (effectiveView === "notes") {
      return (
        <NotesView
          notes={document.notes ?? []}
          onCreateNote={createNote}
          onUpdateNote={updateNote}
          onDeleteNote={deleteNote}
          onTogglePinned={toggleNotePinned}
        />
      );
    }

    if (effectiveView === "quiz") {
      return (
        <QuizView
          sessions={document.quizSessions ?? []}
          onSaveSession={saveQuizSession}
          onDeleteSession={deleteQuizSession}
        />
      );
    }

    return (
      <WeeklyBoard
        weekDays={weekDays}
        tasks={document.tasks}
        calendarColumns={document.settings.calendarColumns}
        moveCompletedToBottom={document.settings.moveCompletedToBottom}
        moveCompletedSubtasksToBottom={
          document.settings.moveCompletedSubtasksToBottom
        }
        timeFormat={document.settings.timeFormat}
        onCreateTask={createTask}
        onToggleComplete={toggleTaskCompleted}
        onToggleSubtask={toggleSubtaskCompleted}
        onEditTask={(t) => setEditingTaskId(t.id)}
        onDuplicateTask={duplicateTask}
        onDeleteTask={deleteTask}
        onMoveTask={moveTaskToDateAndOrder}
      />
    );
  };

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-background text-foreground">
      {/* Mobile drawer sidebar */}
      {mobileMenuOpen ? (
        <div
          className="fixed inset-0 z-50 flex bg-black/40 md:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <aside className="flex h-full w-64 flex-col justify-between border-r border-sidebar-border bg-sidebar p-3 text-sidebar-foreground">
            <div className="space-y-5">
              <div className="flex items-center justify-between px-2 pt-1">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
                    T
                  </span>
                  <span className="text-base font-semibold tracking-tight">
                    Taskry
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Close navigation"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <nav aria-label="Mobile" className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = effectiveView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveView(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>
        </div>
      ) : null}

      <header className="sticky top-0 z-30 shrink-0 border-b border-border bg-background/95 backdrop-blur-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Open navigation"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-4 w-4" />
            </Button>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
              T
            </span>
            <span className="text-base font-semibold tracking-tight">
              Taskry
            </span>
          </div>

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = effectiveView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {effectiveView === "week" ? (
          <div className="border-t border-border/60 px-4 pt-2.5 pb-3 text-xs md:py-2">
            <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-6">
              

              <div className="flex w-full items-center gap-1.5 md:w-auto">
                <HeaderCalendarPopover
                  tasks={document.tasks}
                  selectedDate={weekAnchor}
                  weekStartsOn={document.settings.weekStartsOn}
                  onSelectDate={(dateIso) => setWeekAnchor(dateIso)}
                />
                <HeaderSearchBox
                  tasks={document.tasks}
                  value={searchQuery}
                  onChange={setSearchQuery}
                  onSelectTask={(task) => {
                    if (task.date) {
                      setWeekAnchor(task.date);
                    }
                    setEditingTaskId(task.id);
                  }}
                />
                <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Previous week"
                  onClick={() => setWeekAnchor((prev) => addDaysIso(prev, -7))}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setWeekAnchor(getTodayIsoDate())}
                >
                  Today
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Next week"
                  onClick={() => setWeekAnchor((prev) => addDaysIso(prev, 7))}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 pt-0.5 text-muted-foreground md:gap-2 md:pt-0">
                <button
                  type="button"
                  onClick={() => setStatsFilter("total")}
                  className="rounded-sm px-1.5 py-0.5 transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Total: {stats.total}
                </button>
                <button
                  type="button"
                  onClick={() => setStatsFilter("completed")}
                  className="rounded-sm px-1.5 py-0.5 transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Done: {stats.completed}
                </button>
                <button
                  type="button"
                  onClick={() => setStatsFilter("pending")}
                  className="rounded-sm px-1.5 py-0.5 transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Pending: {stats.pending}
                </button>
                <button
                  type="button"
                  onClick={() => setStatsFilter("overdue")}
                  className={cn(
                    "rounded-sm px-1.5 py-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    stats.overdue > 0
                      ? "text-destructive hover:bg-destructive/10"
                      : "hover:bg-accent hover:text-foreground",
                  )}
                >
                  Overdue: {stats.overdue}
                </button>
                <span className="px-1 font-medium text-foreground">
                  Week: {stats.weeklyCompletionPercent}%
                </span>
              </div>
            </div>
          </div>
        ) : null}
      </header>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto p-4 pb-20">
          {syncStatus === "loading" && document.tasks.length === 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
              {Array.from({ length: 7 }, (_, i) => (
                <div
                  key={i}
                  className="h-72 animate-pulse rounded-lg border border-border bg-muted/40"
                />
              ))}
            </div>
          ) : (
            renderMainContent()
          )}
        </main>

        <TaskEditorDialog
          task={editingTask}
          variant="sidebar"
          timeFormat={document.settings.timeFormat}
          moveCompletedSubtasksToBottom={
            document.settings.moveCompletedSubtasksToBottom
          }
          onClose={() => setEditingTaskId(null)}
          onSave={updateTask}
          onDelete={deleteTask}
          onDeleteSeries={deleteRecurringSeries}
        />
      </div>

      <PomodoroTimer
        focusMinutes={document.settings.pomodoroFocusMinutes}
        breakMinutes={document.settings.pomodoroBreakMinutes}
        playMusic={document.settings.pomodoroPlayMusic}
        onUpdateDurations={updateSettings}
      />

      <TaskEditorDialog
        task={editingTask}
        variant="dialog"
        timeFormat={document.settings.timeFormat}
        moveCompletedSubtasksToBottom={
          document.settings.moveCompletedSubtasksToBottom
        }
        onClose={() => setEditingTaskId(null)}
        onSave={updateTask}
        onDelete={deleteTask}
        onDeleteSeries={deleteRecurringSeries}
      />

      <StatsTasksDialog
        openFilter={statsFilter}
        onChangeFilter={setStatsFilter}
        onClose={() => setStatsFilter(null)}
        tasks={document.tasks}
        stats={stats}
        todayIso={todayIso}
        onToggleComplete={toggleTaskCompleted}
        onSelectTask={(task) => {
          if (task.date) {
            setWeekAnchor(task.date);
          }
          setEditingTaskId(task.id);
          setStatsFilter(null);
        }}
      />

      <ConflictDialog conflict={conflict} onResolve={resolveConflict} />
    </div>
  );
}
