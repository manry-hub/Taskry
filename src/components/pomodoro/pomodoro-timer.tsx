"use client";

import { useEffect, useRef, useState } from "react";
import {
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Timer,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { usePomodoro } from "@/hooks/use-pomodoro";
import { cn } from "@/lib/utils";
import { clampPomodoroMinutes } from "@/lib/utils/pomodoro";

interface PomodoroTimerProps {
  focusMinutes: number;
  breakMinutes: number;
  playMusic: boolean;
  onUpdateDurations: (patch: {
    pomodoroFocusMinutes?: number;
    pomodoroBreakMinutes?: number;
    pomodoroPlayMusic?: boolean;
  }) => void;
}

/** Compact topbar Pomodoro widget with Start/Pause/Reset and custom Focus/Break popover. */
export function PomodoroTimer({
  focusMinutes,
  breakMinutes,
  playMusic,
  onUpdateDurations,
}: PomodoroTimerProps) {
  const {
    phase,
    isRunning,
    formattedTime,
    start,
    pause,
    reset,
    switchPhase,
  } = usePomodoro(focusMinutes, breakMinutes, playMusic);

  const [configOpen, setConfigOpen] = useState(false);
  const [draftFocus, setDraftFocus] = useState(String(focusMinutes));
  const [draftBreak, setDraftBreak] = useState(String(breakMinutes));
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!configOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setConfigOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setConfigOpen(false);
    };
    window.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      window.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [configOpen]);

  const handleOpenConfig = () => {
    setDraftFocus(String(focusMinutes));
    setDraftBreak(String(breakMinutes));
    setConfigOpen((prev) => !prev);
  };

  const handleApplyDurations = (event: React.FormEvent) => {
    event.preventDefault();
    const nextFocus = clampPomodoroMinutes(
      Number.parseInt(draftFocus, 10) || 25,
      1,
      180,
    );
    const nextBreak = clampPomodoroMinutes(
      Number.parseInt(draftBreak, 10) || 5,
      1,
      60,
    );
    onUpdateDurations({
      pomodoroFocusMinutes: nextFocus,
      pomodoroBreakMinutes: nextBreak,
    });
    setDraftFocus(String(nextFocus));
    setDraftBreak(String(nextBreak));
    setConfigOpen(false);
  };

  return (
    <div ref={containerRef} className="fixed right-4 bottom-4 z-40">
      <div className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs shadow-lg">
        <Timer
          className={cn(
            "h-3.5 w-3.5 shrink-0",
            isRunning ? "text-primary" : "text-muted-foreground",
          )}
        />
        <span
          className={cn(
            "hidden rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide sm:inline",
            phase === "focus"
              ? "bg-primary/10 text-primary"
              : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
          )}
        >
          {phase === "focus" ? "Focus" : "Break"}
        </span>
        <span
          data-testid="pomodoro-display"
          className="font-mono text-xs font-semibold tabular-nums"
        >
          {formattedTime}
        </span>

        <div className="flex items-center gap-0.5 border-l border-border pl-1">
          <button
            type="button"
            aria-label={isRunning ? "Pause Pomodoro" : "Start Pomodoro"}
            onClick={isRunning ? pause : start}
            className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {isRunning ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            aria-label="Reset Pomodoro"
            onClick={reset}
            className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Configure Pomodoro"
            aria-expanded={configOpen}
            onClick={handleOpenConfig}
            className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {configOpen ? (
        <div
          role="dialog"
          aria-label="Pomodoro settings"
          className="absolute right-0 bottom-full z-50 mb-2 w-64 rounded-lg border border-border bg-popover p-3 text-popover-foreground shadow-lg"
        >
          <div className="mb-3 flex items-center gap-1 rounded-md border border-border bg-muted/40 p-0.5">
            <button
              type="button"
              onClick={() => switchPhase("focus")}
              className={cn(
                "flex-1 rounded px-2 py-1 text-xs font-medium transition-colors",
                phase === "focus" && "bg-background shadow-xs",
              )}
            >
              Focus
            </button>
            <button
              type="button"
              onClick={() => switchPhase("break")}
              className={cn(
                "flex-1 rounded px-2 py-1 text-xs font-medium transition-colors",
                phase === "break" && "bg-background shadow-xs",
              )}
            >
              Break
            </button>
          </div>

          <form onSubmit={handleApplyDurations} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="pomodoro-focus-input"
                  className="mb-1 block text-[11px] font-medium text-muted-foreground"
                >
                  Focus (min)
                </label>
                <Input
                  id="pomodoro-focus-input"
                  type="number"
                  min={1}
                  max={180}
                  value={draftFocus}
                  onChange={(e) => setDraftFocus(e.target.value)}
                  className="h-8 text-xs"
                />
              </div>
              <div>
                <label
                  htmlFor="pomodoro-break-input"
                  className="mb-1 block text-[11px] font-medium text-muted-foreground"
                >
                  Break (min)
                </label>
                <Input
                  id="pomodoro-break-input"
                  type="number"
                  min={1}
                  max={60}
                  value={draftBreak}
                  onChange={(e) => setDraftBreak(e.target.value)}
                  className="h-8 text-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-md border border-border/70 px-2.5 py-2">
              <label
                htmlFor="pomodoro-music-switch"
                className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-foreground"
              >
                {playMusic ? (
                  <Volume2 className="h-3.5 w-3.5 text-primary" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 text-muted-foreground" />
                )}
                Focus music
              </label>
              <Switch
                id="pomodoro-music-switch"
                checked={playMusic}
                onCheckedChange={(checked) =>
                  onUpdateDurations({ pomodoroPlayMusic: checked })
                }
              />
            </div>

            <Button type="submit" size="sm" className="w-full">
              Apply Durations
            </Button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
