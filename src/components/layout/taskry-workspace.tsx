"use client";

import { useMemo, useState } from "react";
import { useTheme } from "next-themes";
import {
  Calendar,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudOff,
  FileText,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Search,
  Settings,
  Sun,
  X,
} from "lucide-react";
import { NotesView } from "@/components/notes/notes-view";
import { ConflictDialog } from "@/components/planner/conflict-dialog";
import { WeeklyBoard } from "@/components/planner/weekly-board";
import { SettingsView } from "@/components/settings/settings-view";
import { TaskEditorDialog } from "@/components/tasks/task-editor-dialog";
import { TaskListView } from "@/components/tasks/task-list-view";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTaskry, type WorkspaceView } from "@/hooks/use-taskry";
import { cn } from "@/lib/utils";
import {
  addDaysIso,
  formatWeekRange,
  getTodayIsoDate,
  getWeekDays,
} from "@/lib/utils/dates";
import { computeProductivityStats } from "@/lib/utils/overview";
import type { Task, TaskPriority } from "@/types/taskry";

/** Primary Taskry application shell with responsive sidebar, planner, and sync status. */
export function TaskryWorkspace() {
  const {
    document,
    syncStatus,
    syncError,
    conflict,
    runSync,
    createTask,
    updateTask,
    deleteTask,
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
    importDocument,
    resolveConflict,
  } = useTaskry();

  const { resolvedTheme, setTheme } = useTheme();
  const [activeView, setActiveView] = useState<WorkspaceView>("week");
  const [weekAnchor, setWeekAnchor] = useState<string>(() => getTodayIsoDate());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "all">(
    "all",
  );
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "completed"
  >("all");

  const todayIso = getTodayIsoDate();
  const weekDays = useMemo(
    () => getWeekDays(weekAnchor, document.settings.weekStartsOn),
    [weekAnchor, document.settings.weekStartsOn],
  );

  const stats = useMemo(
    () => computeProductivityStats(document.tasks, todayIso, weekDays),
    [document.tasks, todayIso, weekDays],
  );

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return document.tasks.filter((task) => {
      if (query && !task.title.toLowerCase().includes(query)) return false;
      if (priorityFilter !== "all" && task.priority !== priorityFilter) {
        return false;
      }
      if (statusFilter === "pending" && task.completed) return false;
      if (statusFilter === "completed" && !task.completed) return false;
      return true;
    });
  }, [document.tasks, searchQuery, priorityFilter, statusFilter]);

  const editingTask: Task | null =
    editingTaskId
      ? (document.tasks.find((t) => t.id === editingTaskId) ?? null)
      : null;

  const effectiveView: WorkspaceView =
    activeView === "week" && !document.settings.showCalendar
      ? "today"
      : activeView;

  const navItems: Array<{
    id: WorkspaceView;
    label: string;
    icon: typeof CalendarDays;
  }> = [
    ...(document.settings.showCalendar
      ? [{ id: "week" as const, label: "My Week", icon: CalendarDays }]
      : []),
    { id: "today", label: "Today", icon: Calendar },
    { id: "notes", label: "Notes", icon: FileText },
  ];

  const renderSyncBadge = () => {
    switch (syncStatus) {
      case "loading":
        return <Badge variant="muted">Loading…</Badge>;
      case "saving":
        return (
          <Badge variant="muted" className="gap-1">
            <RefreshCw className="h-3 w-3 animate-spin" />
            Saving
          </Badge>
        );
      case "saved":
        return (
          <Badge variant="muted" className="gap-1">
            <Cloud className="h-3 w-3" />
            Saved
          </Badge>
        );
      case "offline":
        return (
          <Badge className="gap-1 border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300">
            <CloudOff className="h-3 w-3" />
            Offline
          </Badge>
        );
      case "conflict":
        return <Badge variant="destructive">Conflict (409)</Badge>;
      case "error":
        return (
          <button type="button" onClick={() => void runSync()}>
            <Badge variant="destructive" title={syncError ?? "Sync error"}>
              Sync Error (Retry)
            </Badge>
          </button>
        );
      default:
        return <Badge variant="muted">Pending</Badge>;
    }
  };

  const renderSidebarContent = (collapsed: boolean) => (
    <div className="flex h-full flex-col justify-between p-3">
      <div className="space-y-5">
        <div
          className={cn(
            "flex items-center pt-1",
            collapsed ? "justify-center" : "justify-between px-2",
          )}
        >
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
              T
            </span>
            {!collapsed ? (
              <span className="text-base font-semibold tracking-tight">
                Taskry
              </span>
            ) : null}
          </div>
          {!collapsed ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="Close navigation"
              onClick={() => setMobileMenuOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          ) : null}
        </div>

        <nav aria-label="Primary" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = effectiveView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={collapsed ? item.label : undefined}
                aria-label={item.label}
                onClick={() => {
                  setActiveView(item.id);
                  setMobileMenuOpen(false);
                }}
                className={cn(
                  "flex w-full items-center rounded-md py-1.5 text-sm font-medium transition-colors",
                  collapsed ? "justify-center px-1.5" : "gap-2.5 px-2.5",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed ? item.label : null}
              </button>
            );
          })}
        </nav>
      </div>

      <button
        type="button"
        title={collapsed ? "Settings & Backup" : undefined}
        aria-label="Settings & Backup"
        onClick={() => {
          setActiveView("settings");
          setMobileMenuOpen(false);
        }}
        className={cn(
          "flex w-full items-center rounded-md py-1.5 text-sm font-medium transition-colors",
          collapsed ? "justify-center px-1.5" : "gap-2.5 px-2.5",
          effectiveView === "settings"
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60",
        )}
      >
        <Settings className="h-4 w-4 shrink-0" />
        {!collapsed ? "Settings & Backup" : null}
      </button>
    </div>
  );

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

    if (effectiveView === "week") {
      return (
        <WeeklyBoard
          weekDays={weekDays}
          tasks={filteredTasks}
          calendarColumns={document.settings.calendarColumns}
          moveCompletedToBottom={document.settings.moveCompletedToBottom}
          timeFormat={document.settings.timeFormat}
          onCreateTask={createTask}
          onToggleComplete={toggleTaskCompleted}
          onEditTask={(t) => setEditingTaskId(t.id)}
          onDuplicateTask={duplicateTask}
          onDeleteTask={deleteTask}
          onMoveTask={moveTaskToDateAndOrder}
        />
      );
    }

    return (
      <TaskListView
        title="Today"
        tasks={filteredTasks.filter((t) => t.date === todayIso)}
        moveCompletedToBottom={document.settings.moveCompletedToBottom}
        moveCompletedSubtasksToBottom={
          document.settings.moveCompletedSubtasksToBottom
        }
        showSubtasks
        timeFormat={document.settings.timeFormat}
        onCreateTask={createTask}
        onToggleComplete={toggleTaskCompleted}
        onToggleSubtask={toggleSubtaskCompleted}
        onEditTask={(t) => setEditingTaskId(t.id)}
        onDuplicateTask={duplicateTask}
        onDeleteTask={deleteTask}
      />
    );
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground">
      {/* Desktop fixed persistent/collapsible sidebar */}
      <aside
        className={cn(
          "hidden h-screen shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-all duration-200 lg:block",
          sidebarCollapsed ? "w-14" : "w-60",
        )}
      >
        {renderSidebarContent(sidebarCollapsed)}
      </aside>

      {/* Mobile/tablet drawer sidebar */}
      {mobileMenuOpen ? (
        <div
          className="fixed inset-0 z-40 flex bg-black/40 lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <aside className="h-full w-64 border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
            {renderSidebarContent(false)}
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="shrink-0 border-b border-border bg-background/95 backdrop-blur-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="lg:hidden"
                aria-label="Open navigation"
                onClick={() => setMobileMenuOpen(true)}
              >
                <Menu className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="hidden lg:inline-flex"
                aria-label={
                  sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
                }
                onClick={() => setSidebarCollapsed((c) => !c)}
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen className="h-4 w-4" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" />
                )}
              </Button>

              {effectiveView === "week" ? (
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Previous week"
                    onClick={() =>
                      setWeekAnchor((prev) => addDaysIso(prev, -7))
                    }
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
                    onClick={() =>
                      setWeekAnchor((prev) => addDaysIso(prev, 7))
                    }
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  <span className="ml-1.5 hidden text-sm font-medium sm:inline">
                    {formatWeekRange(weekDays)}
                  </span>
                </div>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              {renderSyncBadge()}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Toggle theme"
                onClick={() =>
                  setTheme(resolvedTheme === "dark" ? "light" : "dark")
                }
              >
                {resolvedTheme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          {effectiveView !== "settings" && effectiveView !== "notes" ? (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 px-4 py-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-44 sm:w-56">
                  <Search className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search tasks..."
                    aria-label="Search tasks"
                    className="h-8 pl-8 text-xs"
                  />
                </div>
                <select
                  aria-label="Filter by priority"
                  value={priorityFilter}
                  onChange={(e) =>
                    setPriorityFilter(e.target.value as TaskPriority | "all")
                  }
                  className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                >
                  <option value="all">All priorities</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                  <option value="none">None</option>
                </select>
                <select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(
                      e.target.value as "all" | "pending" | "completed",
                    )
                  }
                  className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                >
                  <option value="all">All status</option>
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-muted-foreground">
                <span>Total: {stats.total}</span>
                <span>Done: {stats.completed}</span>
                <span>Pending: {stats.pending}</span>
                <span className={stats.overdue > 0 ? "text-destructive" : ""}>
                  Overdue: {stats.overdue}
                </span>
                <span className="font-medium text-foreground">
                  Week: {stats.weeklyCompletionPercent}%
                </span>
              </div>
            </div>
          ) : null}
        </header>

        <main className="min-w-0 flex-1 overflow-y-auto p-4">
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
      </div>

      <TaskEditorDialog
        task={editingTask}
        timeFormat={document.settings.timeFormat}
        moveCompletedSubtasksToBottom={
          document.settings.moveCompletedSubtasksToBottom
        }
        onClose={() => setEditingTaskId(null)}
        onSave={updateTask}
        onDelete={deleteTask}
      />

      <ConflictDialog conflict={conflict} onResolve={resolveConflict} />
    </div>
  );
}
