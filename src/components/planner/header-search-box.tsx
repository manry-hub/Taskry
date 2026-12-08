"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { CheckCircle2, Circle, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useDismissablePopover } from "@/hooks/use-dismissable-popover";
import { cn } from "@/lib/utils";
import { formatDayHeader } from "@/lib/utils/dates";
import type { Task } from "@/types/taskry";

interface HeaderSearchBoxProps {
  tasks: Task[];
  value: string;
  onChange: (value: string) => void;
  onSelectTask: (task: Task) => void;
}

/** Global task search input with an inline dropdown of matching tasks across all dates. */
export function HeaderSearchBox({
  tasks,
  value,
  onChange,
  onSelectTask,
}: HeaderSearchBoxProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const closeDropdown = useCallback(() => setOpen(false), []);

  useDismissablePopover(open, containerRef, closeDropdown);

  const trimmedQuery = value.trim().toLowerCase();

  const matches = useMemo(() => {
    if (!trimmedQuery) return [];
    return tasks
      .filter((task) => {
        const titleMatch = task.title.toLowerCase().includes(trimmedQuery);
        const descMatch = task.description.toLowerCase().includes(trimmedQuery);
        const linkMatch = (task.link ?? "").toLowerCase().includes(trimmedQuery);
        return titleMatch || descMatch || linkMatch;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return (a.date ?? "9999-99-99").localeCompare(b.date ?? "9999-99-99");
      });
  }, [tasks, trimmedQuery]);

  const showDropdown = open && trimmedQuery.length > 0;

  return (
    <div ref={containerRef} className="relative flex-1 md:w-72 md:flex-initial">
      <Search className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 text-muted-foreground" />
      <Input
        value={value}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        placeholder="Search all tasks..."
        aria-label="Search tasks"
        className="h-8 pr-7 pl-8 text-xs"
      />
      {value ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onChange("");
            setOpen(false);
          }}
          className="absolute top-2 right-2 rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : null}

      {showDropdown ? (
        <div
          role="listbox"
          aria-label="Global search results"
          className="fixed inset-x-4 top-28 z-50 mx-auto max-h-80 max-w-md overflow-y-auto rounded-lg border border-border bg-popover p-1.5 text-popover-foreground shadow-xl sm:absolute sm:inset-x-auto sm:top-full sm:left-0 sm:mt-1.5 sm:w-88"
        >
          {matches.length === 0 ? (
            <p className="px-2.5 py-3 text-center text-xs text-muted-foreground">
              No tasks match &ldquo;{value.trim()}&rdquo;.
            </p>
          ) : (
            <div className="space-y-0.5">
              <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {matches.length} matching{" "}
                {matches.length === 1 ? "task" : "tasks"}
              </div>
              {matches.slice(0, 20).map((task) => {
                const dateInfo = task.date ? formatDayHeader(task.date) : null;
                return (
                  <button
                    key={task.id}
                    type="button"
                    role="option"
                    aria-selected={false}
                    onClick={() => {
                      onSelectTask(task);
                      setOpen(false);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors hover:bg-accent"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      {task.completed ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                      )}
                      <span
                        className={cn(
                          "truncate font-medium",
                          task.completed && "line-through text-muted-foreground",
                        )}
                      >
                        {task.title}
                      </span>
                    </span>
                    <span className="shrink-0 text-[10px] text-muted-foreground">
                      {dateInfo
                        ? `${dateInfo.monthShort} ${dateInfo.dayNumber}`
                        : "Unscheduled"}
                    </span>
                  </button>
                );
              })}
              {matches.length > 20 ? (
                <div className="px-2 py-1 text-[10px] text-muted-foreground">
                  Showing first 20 of {matches.length} results
                </div>
              ) : null}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
