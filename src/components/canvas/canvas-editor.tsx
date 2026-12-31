"use client";

import "@excalidraw/excalidraw/index.css";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Excalidraw,
  getSceneVersion,
  reconcileElements,
  serializeAsJSON,
} from "@excalidraw/excalidraw";
import { useTheme } from "next-themes";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Maximize2,
  Minimize2,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import { ShareDialog } from "@/components/share/share-dialog";
import { Button } from "@/components/ui/button";
import {
  useCanvasRealtime,
  type RemoteCollaboratorEntry,
} from "@/hooks/use-canvas-realtime";
import {
  CANVAS_AUTOSAVE_DELAY_MS,
  formatCanvasSaveTime,
  shouldScheduleCanvasSave,
} from "@/lib/canvas/scene-helpers";
import { saveCachedCanvas } from "@/lib/db/canvas-indexed-db";
import { cn } from "@/lib/utils";
import {
  MAX_CANVAS_SCENE_BYTES,
  estimateJsonByteLength,
} from "@/lib/validations/canvas";
import type { CanvasRecord, CanvasScene } from "@/types/canvas";

type SaveState = "saved" | "dirty" | "saving" | "error";

interface CanvasEditorProps {
  canvas: CanvasRecord;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onSaved: (updated: CanvasRecord) => void;
  onRequestRefresh?: () => void;
}

/**
 * Excalidraw whiteboard canvas with ref-backed live scene, phantom-save prevention,
 * 1500ms debounced autosave, Ctrl/Cmd+S shortcut, IndexedDB fallback, theme sync,
 * and Liveblocks real-time collaboration (element sync, file sharing, live cursors).
 */
export default function CanvasEditor({
  canvas,
  isFullscreen = false,
  onToggleFullscreen,
  onSaved,
  onRequestRefresh,
}: CanvasEditorProps) {
  const { resolvedTheme } = useTheme();
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(
    () => (canvas.updatedAt ? new Date(canvas.updatedAt) : null),
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const excalidrawApiRef = useRef<any>(null);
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
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const initialSceneVersion = getSceneVersion(canvas.scene.elements as any);
  const savedVersionRef = useRef<number>(initialSceneVersion);
  const savedBackgroundRef = useRef<string | undefined>(
    typeof canvas.scene.appState?.viewBackgroundColor === "string"
      ? canvas.scene.appState.viewBackgroundColor
      : undefined,
  );
  const lastBroadcastVersionRef = useRef<number>(initialSceneVersion);
  const lastAppliedCanvasUpdatedAtRef = useRef<string>(canvas.updatedAt);
  const backgroundSeededRef = useRef(false);
  const isApplyingRemoteRef = useRef(false);
  const hasDirtyLocalRef = useRef(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSavingRef = useRef(false);
  const onSavedRef = useRef(onSaved);
  const onRequestRefreshRef = useRef(onRequestRefresh);
  const canvasRef = useRef(canvas);

  useEffect(() => {
    onSavedRef.current = onSaved;
  }, [onSaved]);

  useEffect(() => {
    onRequestRefreshRef.current = onRequestRefresh;
  }, [onRequestRefresh]);

  useEffect(() => {
    canvasRef.current = canvas;
  }, [canvas]);

  const applyReconciledElements = useCallback(
    (
      remoteElements: readonly Record<string, unknown>[],
      options?: { markSaved?: boolean; updatedAt?: string },
    ) => {
      const api = excalidrawApiRef.current;
      if (!api) return;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const localElements = api.getSceneElementsIncludingDeleted() as any;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const appState = api.getAppState() as any;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const reconciled = reconcileElements(localElements, remoteElements as any, appState);
      const nextVersion = getSceneVersion(reconciled);

      isApplyingRemoteRef.current = true;
      try {
        api.updateScene({ elements: reconciled });
        lastBroadcastVersionRef.current = nextVersion;
        if (options?.markSaved && !hasDirtyLocalRef.current) {
          savedVersionRef.current = nextVersion;
          if (options.updatedAt) {
            lastAppliedCanvasUpdatedAtRef.current = options.updatedAt;
            setLastSavedAt(new Date(options.updatedAt));
          }
          setSaveState("saved");
        }
      } finally {
        queueMicrotask(() => {
          isApplyingRemoteRef.current = false;
        });
      }
    },
    [],
  );

  const handleRemoteElements = useCallback(
    (elements: readonly Record<string, unknown>[]) => {
      applyReconciledElements(elements, { markSaved: false });
    },
    [applyReconciledElements],
  );

  const handleRemoteFile = useCallback(
    (fileId: string, file: Record<string, unknown>) => {
      const api = excalidrawApiRef.current;
      if (!api) return;
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        api.addFiles([{ ...(file as any), id: fileId }]);
      } catch {
        // Ignore malformed/duplicate remote file entries.
      }
    },
    [],
  );

  const handleRemoteSaved = useCallback((updatedAt: string) => {
    if (updatedAt <= lastAppliedCanvasUpdatedAtRef.current) return;
    onRequestRefreshRef.current?.();
  }, []);

  const handleCollaboratorsChange = useCallback(
    (collaborators: Map<string, RemoteCollaboratorEntry>) => {
      const api = excalidrawApiRef.current;
      if (!api) return;
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        api.updateScene({ collaborators: collaborators as any });
      } catch {
        // Ignore transient scene updates while unmounting.
      }
    },
    [],
  );

  const handleRejoin = useCallback(() => {
    onRequestRefreshRef.current?.();
  }, []);

  const {
    liveStatus,
    peerCount,
    seedKnownFiles,
    broadcastElements,
    broadcastFiles,
    broadcastPointer,
    broadcastSaved,
  } = useCanvasRealtime({
    canvasId: canvas.id,
    onRemoteElements: handleRemoteElements,
    onRemoteFile: handleRemoteFile,
    onRemoteSaved: handleRemoteSaved,
    onCollaboratorsChange: handleCollaboratorsChange,
    onRejoin: handleRejoin,
  });

  // Seed already-known embedded files so we don't re-broadcast historical images on join.
  useEffect(() => {
    seedKnownFiles(canvas.scene.files);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvas.id, seedKnownFiles]);

  // Apply newer server snapshots into the mounted Excalidraw instance (fixes stale IndexedDB initialData).
  useEffect(() => {
    if (!excalidrawApiRef.current) return;
    if (canvas.updatedAt <= lastAppliedCanvasUpdatedAtRef.current) return;

    lastAppliedCanvasUpdatedAtRef.current = canvas.updatedAt;
    const filesObj = canvas.scene.files;
    if (filesObj && typeof filesObj === "object") {
      const fileList = Object.values(filesObj).filter(
        (f): f is Record<string, unknown> => Boolean(f && typeof f === "object"),
      );
      if (fileList.length > 0) {
        try {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          excalidrawApiRef.current.addFiles(fileList as any);
        } catch {
          // Non-fatal
        }
      }
      seedKnownFiles(filesObj);
    }

    applyReconciledElements(
      canvas.scene.elements as readonly Record<string, unknown>[],
      { markSaved: !hasDirtyLocalRef.current, updatedAt: canvas.updatedAt },
    );

    if (!hasDirtyLocalRef.current) {
      lastSavedJsonRef.current = serializeAsJSON(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        canvas.scene.elements as any,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        canvas.scene.appState as any,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        canvas.scene.files as any,
        "local",
      );
    }
  }, [applyReconciledElements, canvas, seedKnownFiles]);

  const persist = useCallback(
    async (options?: { keepalive?: boolean }) => {
      if (!latestRef.current || isSavingRef.current) return;

      const { elements, appState, files } = latestRef.current;
      const json = serializeAsJSON(elements, appState, files, "local");
      if (json === lastSavedJsonRef.current) {
        hasDirtyLocalRef.current = false;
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
        const res = await fetch(
          `/api/canvases/${encodeURIComponent(canvasRef.current.id)}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ scene: parsed }),
            keepalive: options?.keepalive,
          },
        );

        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(data.error || "Failed to save canvas.");
        }

        const data = (await res.json()) as { canvas: CanvasRecord };
        lastSavedJsonRef.current = json;
        savedVersionRef.current = getSceneVersion(elements);
        savedBackgroundRef.current = appState?.viewBackgroundColor;
        lastAppliedCanvasUpdatedAtRef.current = data.canvas.updatedAt;
        hasDirtyLocalRef.current = false;
        setLastSavedAt(new Date(data.canvas.updatedAt));
        setSaveState("saved");
        await saveCachedCanvas(data.canvas);
        broadcastSaved(data.canvas.updatedAt);
        onSavedRef.current(data.canvas);
      } catch (error) {
        if (!options?.keepalive) {
          setSaveState("error");
          toast.error(
            error instanceof Error
              ? `${error.message} (saved locally)`
              : "Failed to save canvas (saved locally).",
          );
        }
      } finally {
        isSavingRef.current = false;
      }
    },
    [broadcastSaved],
  );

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
      if (isApplyingRemoteRef.current) return;

      const nextVersion = getSceneVersion(elements);
      const check = shouldScheduleCanvasSave({
        nextVersion,
        savedVersion: savedVersionRef.current,
        nextBackground: appState?.viewBackgroundColor,
        savedBackground: savedBackgroundRef.current,
        backgroundSeeded: backgroundSeededRef.current,
      });

      if (!backgroundSeededRef.current) {
        backgroundSeededRef.current = true;
        savedBackgroundRef.current = check.nextSavedBackground;
      }

      if (nextVersion !== lastBroadcastVersionRef.current) {
        lastBroadcastVersionRef.current = nextVersion;
        broadcastElements(elements as readonly Record<string, unknown>[]);
        broadcastFiles(files as Record<string, unknown>);
      }

      if (check.shouldSave) {
        hasDirtyLocalRef.current = true;
        setSaveState((prev) => (prev === "saving" ? prev : "dirty"));
        scheduleSave();
      }
    },
    [broadcastElements, broadcastFiles, scheduleSave],
  );

  const handlePointerUpdate = useCallback(
    (payload: {
      pointer: { x: number; y: number; tool: "pointer" | "laser" };
      button: "down" | "up";
    }) => {
      broadcastPointer(payload.pointer, payload.button);
    },
    [broadcastPointer],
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

  // Recalculate Excalidraw bounding rect and pointer offsets when fullscreen toggles.
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      excalidrawApiRef.current?.refresh?.();
      window.dispatchEvent(new Event("resize"));
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [isFullscreen]);

  // Flush pending debounced autosave on unmount / canvas switch.
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
        void persist({ keepalive: true });
      }
    };
  }, [persist]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Compact status strip inside editor */}
      <div className="flex h-8 shrink-0 items-center justify-between gap-2 border-b border-border bg-muted/10 px-3 text-[11px]">
        <div className="flex items-center gap-3">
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

          <span
            aria-label={
              liveStatus === "live"
                ? `Live sync connected with ${peerCount} device${peerCount === 1 ? "" : "s"}`
                : liveStatus === "connecting"
                  ? "Connecting to live sync"
                  : "Local mode"
            }
            className="flex items-center gap-1.5 border-l border-border pl-3 text-muted-foreground"
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                liveStatus === "live"
                  ? "bg-emerald-500"
                  : liveStatus === "connecting"
                    ? "animate-pulse bg-amber-400"
                    : "bg-muted-foreground/50",
              )}
            />
            <span className="tabular-nums">
              {liveStatus === "live"
                ? `Live · ${peerCount}`
                : liveStatus === "connecting"
                  ? "Connecting..."
                  : "Local"}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-1">
          <ShareDialog
            resourceType="canvas"
            resourceId={canvas.id}
            resourceTitle={canvas.title}
            compact
          />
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
          {onToggleFullscreen ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              aria-pressed={isFullscreen}
              title={isFullscreen ? "Exit fullscreen" : "Fullscreen canvas"}
              className="h-6 gap-1 px-2 text-[11px]"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="h-3 w-3" />
                  <span className="hidden sm:inline">Exit</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3 w-3" />
                  <span className="hidden sm:inline">Fullscreen</span>
                </>
              )}
            </Button>
          ) : null}
        </div>
      </div>

      {/* Excalidraw Canvas Surface */}
      <div className="relative min-h-0 flex-1">
        <Excalidraw
          excalidrawAPI={(api) => {
            excalidrawApiRef.current = api;
          }}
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
          onPointerUpdate={handlePointerUpdate}
          theme={resolvedTheme === "dark" ? "dark" : "light"}
        />
      </div>
    </div>
  );
}
