export type PomodoroPhase = "focus" | "break";

/** Clamps a Pomodoro duration (in minutes) within allowed bounds. */
export function clampPomodoroMinutes(
  value: number,
  min: number,
  max: number,
): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

/** Returns total seconds for the given Pomodoro phase and configured minutes. */
export function getPhaseDurationSeconds(
  phase: PomodoroPhase,
  focusMinutes: number,
  breakMinutes: number,
): number {
  const minutes =
    phase === "focus"
      ? clampPomodoroMinutes(focusMinutes, 1, 180)
      : clampPomodoroMinutes(breakMinutes, 1, 60);
  return minutes * 60;
}

/** Formats remaining seconds as MM:SS (e.g., 25:00, 04:59). */
export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/** Alternates between Focus and Break phases. */
export function getNextPomodoroPhase(phase: PomodoroPhase): PomodoroPhase {
  return phase === "focus" ? "break" : "focus";
}
