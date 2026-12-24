"use client";

import "@excalidraw/excalidraw/index.css";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Excalidraw,
  getSceneVersion,
  serializeAsJSON,
} from "@excalidraw/excalidraw";
import { useTheme } from "next-themes";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  CANVAS_AUTOSAVE_DELAY_MS,
  formatCanvasSaveTime,
  shouldScheduleCanvasSave,
} from "@/lib/canvas/scene-helpers";
import { saveCachedCanvas } from "@/lib/db/canvas-indexed-db";
import {
  MAX_CANVAS_SCENE_BYTES,
  estimateJsonByteLength,
} from "@/lib/validations/canvas";
import type { CanvasRecord, CanvasScene } from "@/types/canvas";

type SaveState = "saved" | "dirty" | "saving" | "error";

interface CanvasEditorProps {
  canvas: CanvasRecord;
  onSaved: (updated: CanvasRecord) => void;
}

/**
 * Excalidraw whiteboard canvas with ref-backed live scene, phantom-save prevention,
 * 1500ms debounced autosave, Ctrl/Cmd+S shortcut, IndexedDB fallback, and theme sync.
 */
export default function CanvasEditor({ canvas, onSaved }: CanvasEditorProps) {
  const { resolvedTheme } = useTheme();
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(
    () => (canvas.updatedAt ? new Date(canvas.updatedAt) : null),
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const latestRef = useRef<{ elements: any[]; appState: any; files: any } | null>(
    null,
  );
  const lastSavedJsonRef = useRef<string>(
    serializeAsJSON(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      canvas.scene.elements as any,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      canvas.scene.appState as any,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      canvas.scene.files as any,
      "local",
    ),
  );
  const savedVersionRef = useRef<number>(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    getSceneVersion(canvas.scene.elements as any),
  );
  const savedBackgroundRef = useRef<string | undefined>(
    typeof canvas.scene.appState?.viewBackgroundColor === "string"
      ? canvas.scene.appState.viewBackgroundColor
      : undefined,
  );
  const backgroundSeededRef = useRef(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSavingRef = useRef(false);
  const onSavedRef = useRef(onSaved);
  const canvasRef = useRef(canvas);

  useEffect(() => {
    onSavedRef.current = onSaved;
  }, [onSaved]);

  useEffect(() => {
    canvasRef.current = canvas;
  }, [canvas]);

  const persist = useCallback(async () => {
    if (!latestRef.current || isSavingRef.current) return;

    const { elements, appState, files } = latestRef.current;
    const json = serializeAsJSON(elements, appState, files, "local");
    if (json === lastSavedJsonRef.current) {
      setSaveState("saved");
      return;
    }

    const bytes = estimateJsonByteLength(json);
    if (bytes > MAX_CANVAS_SCENE_BYTES) {
      setSaveState("error");
      toast.error(
        `Canvas is too large (${Math.round(bytes / 1024)} KB, max ${
          MAX_CANVAS_SCENE_BYTES / 1024 / 1024
        } MB). Try removing large embedded images.`,
      );
      return;
    }

    isSavingRef.current = true;
    setSaveState("saving");

    const parsed = JSON.parse(json) as CanvasScene;
    const nowIso = new Date().toISOString();
    const localRecord: CanvasRecord = {
      ...canvasRef.current,
      scene: parsed,
      updatedAt: nowIso,
    };

    // Always persist locally first for offline resilience.
    await saveCachedCanvas(localRecord);

    try {
      const res = await fetch(`/api/canvases/${encodeURIComponent(canvasRef.current.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scene: parsed }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "Failed to save canvas.");
      }

      const data = (await res.json()) as { canvas: CanvasRecord };
      lastSavedJsonRef.current = json;
      savedVersionRef.current = getSceneVersion(elements);
      savedBackgroundRef.current = appState?.viewBackgroundColor;
      setLastSavedAt(new Date(data.canvas.updatedAt));
      setSaveState("saved");
      await saveCachedCanvas(data.canvas);
      onSavedRef.current(data.canvas);
    } catch (error) {
      setSaveState("error");
      toast.error(
        error instanceof Error
          ? `${error.message} (saved locally)`
          : "Failed to save canvas (saved locally).",
      );
    } finally {
      isSavingRef.current = false;
    }
  }, []);

  const scheduleSave = useCallback(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      saveTimerRef.current = null;
      void persist();
    }, CANVAS_AUTOSAVE_DELAY_MS);
  }, [persist]);

  const saveNow = useCallback(() => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    void persist();
  }, [persist]);

  const handleChange = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (elements: any, appState: any, files: any) => {
      latestRef.current = { elements, appState, files };
      const check = shouldScheduleCanvasSave({
        nextVersion: getSceneVersion(elements),
        savedVersion: savedVersionRef.current,
        nextBackground: appState?.viewBackgroundColor,
        savedBackground: savedBackgroundRef.current,
        backgroundSeeded: backgroundSeededRef.current,
      });

      if (!backgroundSeededRef.current) {
        backgroundSeededRef.current = true;
        savedBackgroundRef.current = check.nextSavedBackground;
      }

      if (check.shouldSave) {
        setSaveState((prev) => (prev === "saving" ? prev : "dirty"));
        scheduleSave();
      }
    },
    [scheduleSave],
  );

  // Ctrl/Cmd+S saves immediately instead of triggering browser Save Page.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        event.stopPropagation();
        saveNow();
      }
    };
    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () =>
      window.removeEventListener("keydown", onKeyDown, { capture: true });
  }, [saveNow]);

  // Warn before closing tab with unsaved changes.
  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (saveState === "dirty" || saveState === "saving") {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [saveState]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Compact status strip inside editor */}
      <div className="flex h-8 shrink-0 items-center justify-between gap-2 border-b border-border bg-muted/10 px-3 text-[11px]">
        <div className="flex items-center gap-1.5">
          {saveState === "saving" ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
              <span className="text-muted-foreground">Saving...</span>
            </>
          ) : saveState === "dirty" ? (
            <>
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              <span className="text-amber-500">Unsaved changes</span>
            </>
          ) : saveState === "error" ? (
            <>
              <AlertTriangle className="h-3 w-3 text-destructive" />
              <span className="text-destructive">Save failed (cached locally)</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-3 w-3 text-emerald-500" />
              <span className="text-emerald-600 dark:text-emerald-400">
                {lastSavedAt
                  ? `Saved ${formatCanvasSaveTime(lastSavedAt)}`
                  : "Saved"}
              </span>
            </>
          )}
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={saveNow}
          disabled={saveState === "saving" || saveState === "saved"}
          className="h-6 gap-1 px-2 text-[11px]"
        >
          <Save className="h-3 w-3" />
          Save
        </Button>
      </div>

      {/* Excalidraw Canvas Surface */}
      <div className="relative min-h-0 flex-1">
        <Excalidraw
          initialData={{
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            elements: canvas.scene.elements as any,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            appState: { ...canvas.scene.appState, collaborators: new Map() } as any,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            files: canvas.scene.files as any,
            scrollToContent: true,
          }}
          onChange={handleChange}
          theme={resolvedTheme === "dark" ? "dark" : "light"}
        />
      </div>
    </div>
  );
}
