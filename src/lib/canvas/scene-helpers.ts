import type { CanvasScene } from "@/types/canvas";

export const CANVAS_AUTOSAVE_DELAY_MS = 1500;

/** Formats a save timestamp for compact status bar display (e.g. "14:25"). */
export function formatCanvasSaveTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/** Creates an empty valid Excalidraw scene payload. */
export function createEmptyCanvasScene(): CanvasScene {
  return {
    elements: [],
    appState: {},
    files: {},
  };
}

/**
 * Determines whether an Excalidraw onChange event represents a real user edit
 * rather than initial mount hydration or a mere selection move.
 */
export function shouldScheduleCanvasSave(input: {
  nextVersion: number;
  savedVersion: number | null;
  nextBackground: string | undefined;
  savedBackground: string | undefined;
  backgroundSeeded: boolean;
}): { shouldSave: boolean; nextSavedBackground: string | undefined } {
  const effectiveSavedBg =
    !input.backgroundSeeded && input.savedBackground === undefined
      ? input.nextBackground
      : input.savedBackground;

  const versionChanged = input.nextVersion !== input.savedVersion;
  const backgroundChanged = input.nextBackground !== effectiveSavedBg;

  return {
    shouldSave: versionChanged || backgroundChanged,
    nextSavedBackground: effectiveSavedBg,
  };
}

/** Computes a human-readable size label for oversized scene warnings. */
export function formatSceneSizeKb(bytes: number): string {
  return `${Math.round(bytes / 1024)} KB`;
}
