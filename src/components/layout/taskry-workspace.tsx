"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FileText,
  LogOut,
  Menu,
  MessageSquareQuote,
  PanelLeftClose,
  PanelLeftOpen,
  PenTool,
  Settings,
  X,
} from "lucide-react";
import { CanvasView } from "@/components/canvas/canvas-view";
import { NotesView } from "@/components/notes/notes-view";
import { HeaderCalendarPopover } from "@/components/planner/header-calendar-popover";
import { HeaderSearchBox } from "@/components/planner/header-search-box";
import { StatsTasksDialog } from "@/components/planner/stats-tasks-dialog";
import { WeeklyBoard } from "@/components/planner/weekly-board";
import { PomodoroTimer } from "@/components/pomodoro/pomodoro-timer";
import { QuizView } from "@/components/quiz/quiz-view";
import { SettingsView } from "@/components/settings/settings-view";
import { TaskEditorDialog } from "@/components/tasks/task-editor-dialog";
import { Button } from "@/components/ui/button";
import { useTaskNotifications } from "@/hooks/use-task-notifications";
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

const VIEW_HREFS: Record<WorkspaceView, string> = {
  week: "/",
  notes: "/notes",
  canvas: "/canvas",
  quiz: "/quiz",
  settings: "/settings",
};

function getViewFromPathname(pathname: string | null): WorkspaceView {
  if (!pathname) return "week";
  if (pathname.startsWith("/notes")) return "notes";
  if (pathname.startsWith("/canvas")) return "canvas";
  if (pathname.startsWith("/quiz")) return "quiz";
  if (pathname.startsWith("/settings")) return "settings";
  return "week";
}

function getSelectedEntityId(
  pathname: string | null,
  prefix: string,
): string | null {
  if (!pathname || !pathname.startsWith(`${prefix}/`)) return null;
  const rest = pathname.slice(prefix.length + 1).split("/")[0];
  if (!rest) return null;
  try {
    return decodeURIComponent(rest);
  } catch {
    return rest;
  }
}

/** Primary Taskry application shell with collapsible desktop sidebar, planner, and top-right Pomodoro. */
export function TaskryWorkspace({
  authEnabled = false,
}: {
  authEnabled?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const routeNoteId = getSelectedEntityId(pathname, "/notes");
  const routeCanvasId = getSelectedEntityId(pathname, "/canvas");
  const {
    document,
    syncStatus,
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
    saveQuizSession,
    deleteQuizSession,
    importDocument,
  } = useTaskry();

  const activeView = getViewFromPathname(pathname);
  const [weekAnchor, setWeekAnchor] = useState<string>(() => getTodayIsoDate());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statsFilter, setStatsFilter] = useState<TaskStatsFilter | null>(null);

  const todayIso = getTodayIsoDate();

  useTaskNotifications({
    tasks: document.tasks,
    settings: document.settings,
    ready: syncStatus !== "loading",
  });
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
    { id: "canvas", label: "Canvas", icon: PenTool },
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
          selectedNoteId={routeNoteId}
          onSelectNote={(noteId) => {
            router.push(
              noteId ? `/notes/${encodeURIComponent(noteId)}` : "/notes",
            );
          }}
          onCreateNote={createNote}
          onUpdateNote={updateNote}
          onDeleteNote={deleteNote}
        />
      );
    }

    if (effectiveView === "canvas") {
      return (
        <CanvasView
          selectedCanvasId={routeCanvasId}
          onSelectCanvas={(canvasId) => {
            router.push(
              canvasId ? `/canvas/${encodeURIComponent(canvasId)}` : "/canvas",
            );
          }}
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
        onShiftWeek={(deltaDays) =>
          setWeekAnchor((prev) => addDaysIso(prev, deltaDays))
        }
      />
    );
  };

  const primaryNavItems = navItems.filter((item) => item.id !== "settings");
  const settingsNavItem = navItems.find((item) => item.id === "settings");
  const activeViewLabel =
    navItems.find((item) => item.id === effectiveView)?.label ?? "Taskry";

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
      {/* Desktop collapsible sidebar */}
      <aside
        aria-label="Sidebar navigation"
        className={cn(
          "hidden h-full shrink-0 flex-col justify-between border-r border-sidebar-border bg-sidebar py-3 text-sidebar-foreground transition-[width] duration-200 md:flex",
          sidebarCollapsed ? "w-14 items-center px-2" : "w-56 px-3",
        )}
      >
        <div className={cn("space-y-5", sidebarCollapsed && "flex w-full flex-col items-center")}>
          <div
            className={cn(
              "flex items-center",
              sidebarCollapsed ? "flex-col gap-2" : "justify-between px-1.5 pt-0.5",
            )}
          >
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
                T
              </span>
              {sidebarCollapsed ? null : (
                <span className="text-base font-semibold tracking-tight">
                  Taskry
                </span>
              )}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground"
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setSidebarCollapsed((prev) => !prev)}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </Button>
          </div>

          <nav aria-label="Primary" className={cn("space-y-1", sidebarCollapsed && "w-full")}>
            {primaryNavItems.map((item) => {
              const Icon = item.icon;
              const active = effectiveView === item.id;
              return (
                <Link
                  key={item.id}
                  href={VIEW_HREFS[item.id]}
                  title={sidebarCollapsed ? item.label : undefined}
                  aria-label={item.label}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex w-full items-center rounded-md py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    sidebarCollapsed ? "justify-center px-0" : "gap-2.5 px-2.5",
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {sidebarCollapsed ? null : <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        {settingsNavItem ? (
          <div className={cn("border-t border-sidebar-border pt-2", sidebarCollapsed && "w-full")}>
            <Link
              href={VIEW_HREFS.settings}
              title={sidebarCollapsed ? settingsNavItem.label : undefined}
              aria-label={settingsNavItem.label}
              aria-current={effectiveView === "settings" ? "page" : undefined}
              className={cn(
                "flex w-full items-center rounded-md py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                sidebarCollapsed ? "justify-center px-0" : "gap-2.5 px-2.5",
                effectiveView === "settings"
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
              )}
            >
              <Settings className="h-4 w-4 shrink-0" />
              {sidebarCollapsed ? null : (
                <span className="truncate">{settingsNavItem.label}</span>
              )}
            </Link>
            {authEnabled ? (
              <button
                type="button"
                title="Sign out"
                aria-label="Sign out"
                onClick={async () => {
                  await fetch("/api/auth/logout", { method: "POST" });
                  window.location.href = "/login";
                }}
                className={cn(
                  "mt-1 flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent/60 hover:text-destructive",
                  sidebarCollapsed && "justify-center px-0",
                )}
              >
                <LogOut className="h-4 w-4 shrink-0" />
                {sidebarCollapsed ? null : (
                  <span className="truncate">Sign out</span>
                )}
              </button>
            ) : null}
          </div>
        ) : null}
      </aside>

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
                    <Link
                      key={item.id}
                      href={VIEW_HREFS[item.id]}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </aside>
        </div>
      ) : null}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-30 shrink-0 border-b border-border bg-background/95 backdrop-blur-xs">
          <div className="flex items-center justify-between gap-2 px-4 py-2">
            <div className="flex min-w-0 items-center gap-2">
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
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground md:hidden">
                T
              </span>
              <span className="truncate text-base font-semibold tracking-tight md:hidden">
                Taskry
              </span>
              <h1 className="hidden truncate text-sm font-semibold tracking-tight text-foreground md:block">
                {activeViewLabel}
              </h1>
            </div>

            <PomodoroTimer
              focusMinutes={document.settings.pomodoroFocusMinutes}
              breakMinutes={document.settings.pomodoroBreakMinutes}
              playMusic={document.settings.pomodoroPlayMusic}
              onUpdateDurations={updateSettings}
            />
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
      </div>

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
    </div>
  );
}
