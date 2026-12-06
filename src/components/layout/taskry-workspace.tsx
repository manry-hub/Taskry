"use client";

import { useMemo, useState } from "react";
import { useTheme } from "next-themes";
import {
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudOff,
  ListTodo,
  Menu,
  Moon,
  RefreshCw,
  Search,
  Settings,
  SlidersHorizontal,
  Sun,
  X,
} from "lucide-react";
import { ListManagerDialog } from "@/components/lists/list-manager-dialog";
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
    moveTaskToDateAndOrder,
    createList,
    deleteList,
    updateSettings,
    importDocument,
    resolveConflict,
  } = useTaskry();

  const { resolvedTheme, setTheme } = useTheme();
  const [activeView, setActiveView] = useState<WorkspaceView>("week");
  const [weekAnchor, setWeekAnchor] = useState<string>(() => getTodayIsoDate());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [listManagerOpen, setListManagerOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "all">(
    "all",
  );
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "completed"
  >("all");
  const [listFilter, setListFilter] = useState<string>("all");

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
      if (listFilter !== "all" && task.listId !== listFilter) return false;
      return true;
    });
  }, [document.tasks, searchQuery, priorityFilter, statusFilter, listFilter]);

  const editingTask: Task | null =
    editingTaskId
      ? (document.tasks.find((t) => t.id === editingTaskId) ?? null)
      : null;

  const navItems: Array<{
    id: WorkspaceView;
    label: string;
    icon: typeof CalendarDays;
  }> = [
    { id: "week", label: "My Week", icon: CalendarDays },
    { id: "today", label: "Today", icon: Calendar },
    { id: "upcoming", label: "Upcoming", icon: ListTodo },
    { id: "all", label: "All Tasks", icon: SlidersHorizontal },
    { id: "completed", label: "Completed", icon: CheckCircle2 },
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

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-3">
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
            className="lg:hidden"
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <nav aria-label="Primary" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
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

        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Lists
            </span>
            <button
              type="button"
              onClick={() => setListManagerOpen(true)}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Manage
            </button>
          </div>
          {document.lists.length === 0 ? (
            <p className="px-2 text-xs text-muted-foreground">No lists yet</p>
          ) : (
            document.lists.map((list) => {
              const viewKey: WorkspaceView = `list:${list.id}`;
              const active = activeView === viewKey;
              return (
                <button
                  key={list.id}
                  type="button"
                  onClick={() => {
                    setActiveView(viewKey);
                    setMobileMenuOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm transition-colors",
                    active
                      ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60",
                  )}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: list.color }}
                  />
                  <span className="truncate">{list.name}</span>
                </button>
              );
            })
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          setActiveView("settings");
          setMobileMenuOpen(false);
        }}
        className={cn(
          "flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors",
          activeView === "settings"
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60",
        )}
      >
        <Settings className="h-4 w-4 shrink-0" />
        Settings & Backup
      </button>
    </div>
  );

  const renderMainContent = () => {
    if (activeView === "settings") {
      return (
        <SettingsView
          document={document}
          onUpdateSettings={updateSettings}
          onImportDocument={importDocument}
        />
      );
    }

    if (activeView === "week") {
      return (
        <WeeklyBoard
          weekDays={weekDays}
          tasks={filteredTasks}
          lists={document.lists}
          onCreateTask={createTask}
          onToggleComplete={toggleTaskCompleted}
          onEditTask={(t) => setEditingTaskId(t.id)}
          onDuplicateTask={duplicateTask}
          onDeleteTask={deleteTask}
          onMoveTask={moveTaskToDateAndOrder}
        />
      );
    }

    if (activeView === "today") {
      return (
        <TaskListView
          title="Today"
          tasks={filteredTasks.filter((t) => t.date === todayIso)}
          lists={document.lists}
          onCreateTask={createTask}
          onToggleComplete={toggleTaskCompleted}
          onEditTask={(t) => setEditingTaskId(t.id)}
          onDuplicateTask={duplicateTask}
          onDeleteTask={deleteTask}
        />
      );
    }

    if (activeView === "upcoming") {
      return (
        <TaskListView
          title="Upcoming"
          tasks={filteredTasks
            .filter((t) => !t.completed && t.date && t.date >= todayIso)
            .sort((a, b) => (a.date ?? "").localeCompare(b.date ?? ""))}
          lists={document.lists}
          onCreateTask={createTask}
          onToggleComplete={toggleTaskCompleted}
          onEditTask={(t) => setEditingTaskId(t.id)}
          onDuplicateTask={duplicateTask}
          onDeleteTask={deleteTask}
        />
      );
    }

    if (activeView === "completed") {
      return (
        <TaskListView
          title="Completed"
          tasks={filteredTasks.filter((t) => t.completed)}
          lists={document.lists}
          onCreateTask={createTask}
          onToggleComplete={toggleTaskCompleted}
          onEditTask={(t) => setEditingTaskId(t.id)}
          onDuplicateTask={duplicateTask}
          onDeleteTask={deleteTask}
        />
      );
    }

    if (activeView.startsWith("list:")) {
      const targetListId = activeView.replace("list:", "");
      const targetList = document.lists.find((l) => l.id === targetListId);
      return (
        <TaskListView
          title={targetList?.name ?? "List"}
          tasks={filteredTasks.filter((t) => t.listId === targetListId)}
          lists={document.lists}
          defaultListId={targetListId}
          onCreateTask={createTask}
          onToggleComplete={toggleTaskCompleted}
          onEditTask={(t) => setEditingTaskId(t.id)}
          onDuplicateTask={duplicateTask}
          onDeleteTask={deleteTask}
        />
      );
    }

    return (
      <TaskListView
        title="All Tasks"
        tasks={filteredTasks}
        lists={document.lists}
        onCreateTask={createTask}
        onToggleComplete={toggleTaskCompleted}
        onEditTask={(t) => setEditingTaskId(t.id)}
        onDuplicateTask={duplicateTask}
        onDeleteTask={deleteTask}
      />
    );
  };

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-background text-foreground">
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:block">
        {sidebarContent}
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
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-xs">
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

              {activeView === "week" ? (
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

          {activeView !== "settings" ? (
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
                <select
                  aria-label="Filter by list"
                  value={listFilter}
                  onChange={(e) => setListFilter(e.target.value)}
                  className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                >
                  <option value="all">All lists</option>
                  {document.lists.map((list) => (
                    <option key={list.id} value={list.id}>
                      {list.name}
                    </option>
                  ))}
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

        <main className="min-w-0 flex-1 p-4">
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
        lists={document.lists}
        onClose={() => setEditingTaskId(null)}
        onSave={updateTask}
        onDelete={deleteTask}
      />

      <ListManagerDialog
        open={listManagerOpen}
        lists={document.lists}
        onClose={() => setListManagerOpen(false)}
        onCreateList={createList}
        onDeleteList={deleteList}
      />

      <ConflictDialog conflict={conflict} onResolve={resolveConflict} />
    </div>
  );
}
