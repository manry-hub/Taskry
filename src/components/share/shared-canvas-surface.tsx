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
import { AlertTriangle, CheckCircle2, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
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
import { cn } from "@/lib/utils";
import {
  MAX_CANVAS_SCENE_BYTES,
  estimateJsonByteLength,
} from "@/lib/validations/canvas";
import type { CanvasRecord, CanvasScene } from "@/types/canvas";
import type { ShareAccess } from "@/types/share";

type SaveState = "saved" | "dirty" | "saving" | "error";

interface SharedCanvasSurfaceProps {
  token: string;
  access: ShareAccess;
  canvas: CanvasRecord;
  onRequestRefresh: () => Promise<CanvasRecord | null>;
}

/**
 * Excalidraw surface for public shared canvas links.
 * Never writes to the owner's IndexedDB cache; uses `shareToken` for Liveblocks auth.
 */
export default function SharedCanvasSurface({
  token,
  access,
  canvas,
  onRequestRefresh,
}: SharedCanvasSurfaceProps) {
  const { resolvedTheme } = useTheme();
  const canEdit = access === "edit";

  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(() =>
    canvas.updatedAt ? new Date(canvas.updatedAt) : null,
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
  const isApplyingRemoteRef = useRef(false);
  const backgroundSeededRef = useRef(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSavingRef = useRef(false);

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
      const merged = reconcileElements(
        localElements,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        remoteElements as any,
        appState,
      );

      isApplyingRemoteRef.current = true;
      try {
        api.updateScene({ elements: merged });
      } finally {
        isApplyingRemoteRef.current = false;
      }

      if (options?.markSaved) {
        const version = getSceneVersion(merged);
        savedVersionRef.current = version;
        lastBroadcastVersionRef.current = version;
        if (options.updatedAt) {
          setLastSavedAt(new Date(options.updatedAt));
        }
        setSaveState("saved");
      }
    },
    [],
  );

  const handleRemoteElements = useCallback(
    (elements: readonly Record<string, unknown>[]) => {
      applyReconciledElements(elements);
    },
    [applyReconciledElements],
  );

  const handleRemoteFile = useCallback(
    (fileId: string, file: Record<string, unknown>) => {
      const api = excalidrawApiRef.current;
      if (!api) return;
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        api.addFiles([{ id: fileId, ...file } as any]);
      } catch {
        // Ignore malformed files; full scene refetches on SCENE_SAVED.
      }
    },
    [],
  );

  const handleRemoteSaved = useCallback(() => {
    void onRequestRefresh().then((fresh) => {
      if (!fresh) return;
      applyReconciledElements(
        fresh.scene.elements as readonly Record<string, unknown>[],
        { markSaved: !canEdit, updatedAt: fresh.updatedAt },
      );
    });
  }, [applyReconciledElements, canEdit, onRequestRefresh]);

  const handleCollaboratorsChange = useCallback(
    (collaborators: Map<string, RemoteCollaboratorEntry>) => {
      const api = excalidrawApiRef.current;
      if (!api) return;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      api.updateScene({ collaborators: collaborators as any });
    },
    [],
  );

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
    shareToken: token,
    onRemoteElements: handleRemoteElements,
    onRemoteFile: handleRemoteFile,
    onRemoteSaved: handleRemoteSaved,
    onCollaboratorsChange: handleCollaboratorsChange,
    onRejoin: () => {
      void onRequestRefresh();
    },
  });

  useEffect(() => {
    seedKnownFiles(canvas.scene.files);
  }, [canvas.id, canvas.scene.files, seedKnownFiles]);

  const persist = useCallback(
    async (options?: { keepalive?: boolean }) => {
      if (!canEdit || !latestRef.current || isSavingRef.current) return;

      const { elements, appState, files } = latestRef.current;
      const cleanAppState = {
        viewBackgroundColor: appState?.viewBackgroundColor,
        gridSize: appState?.gridSize ?? null,
      };
      const serialized = serializeAsJSON(
        elements,
        cleanAppState,
        files ?? {},
        "local",
      );

      if (serialized === lastSavedJsonRef.current) {
        setSaveState("saved");
        return;
      }

      const bytes = estimateJsonByteLength(serialized);
      if (bytes > MAX_CANVAS_SCENE_BYTES) {
        setSaveState("error");
        toast.error(
          `Canvas is too large (${Math.round(bytes / 1024)} KB). Max is 5 MB.`,
        );
        return;
      }

      const parsedScene = JSON.parse(serialized) as CanvasScene;
      isSavingRef.current = true;
      setSaveState("saving");

      try {
        const response = await fetch(
          `/api/share/${encodeURIComponent(token)}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ scene: parsedScene }),
            keepalive: options?.keepalive,
          },
        );

        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(data?.error || `Save failed (${response.status})`);
        }

        const data = (await response.json()) as { canvas: CanvasRecord };
        lastSavedJsonRef.current = serialized;
        savedVersionRef.current = getSceneVersion(elements);
        savedBackgroundRef.current = cleanAppState.viewBackgroundColor;
        setLastSavedAt(new Date(data.canvas.updatedAt));
        setSaveState("saved");
        broadcastSaved(data.canvas.updatedAt);
      } catch (error) {
        setSaveState("error");
        toast.error(
          error instanceof Error ? error.message : "Failed to save changes.",
        );
      } finally {
        isSavingRef.current = false;
      }
    },
    [broadcastSaved, canEdit, token],
  );

  const scheduleSave = useCallback(() => {
    if (!canEdit) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setSaveState("dirty");
    saveTimerRef.current = setTimeout(() => {
      saveTimerRef.current = null;
      void persist();
    }, CANVAS_AUTOSAVE_DELAY_MS);
  }, [canEdit, persist]);

  const handleChange = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (elements: readonly any[], appState: any, files: any) => {
      if (!canEdit) return;
      latestRef.current = { elements: [...elements], appState, files };

      if (!backgroundSeededRef.current) {
        backgroundSeededRef.current = true;
        if (savedBackgroundRef.current === undefined) {
          savedBackgroundRef.current = appState?.viewBackgroundColor;
        }
      }

      if (isApplyingRemoteRef.current) return;

      const currentVersion = getSceneVersion(elements);
      if (currentVersion !== lastBroadcastVersionRef.current) {
        lastBroadcastVersionRef.current = currentVersion;
        broadcastElements(elements as readonly Record<string, unknown>[]);
      }
      broadcastFiles(files as Record<string, unknown>);

      if (
        shouldScheduleCanvasSave({
          nextVersion: currentVersion,
          savedVersion: savedVersionRef.current,
          nextBackground: appState?.viewBackgroundColor,
          savedBackground: savedBackgroundRef.current,
          backgroundSeeded: backgroundSeededRef.current,
        })
      ) {
        scheduleSave();
      }
    },
    [broadcastElements, broadcastFiles, canEdit, scheduleSave],
  );

  const handlePointerUpdate = useCallback(
    (payload: {
      pointer: { x: number; y: number; tool: "pointer" | "laser" };
      button: "up" | "down";
    }) => {
      broadcastPointer(payload.pointer, payload.button);
    },
    [broadcastPointer],
  );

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
      <div className="flex h-8 shrink-0 items-center justify-between gap-2 border-b border-border bg-muted/10 px-3 text-[11px]">
        <div className="flex items-center gap-3">
          {canEdit ? (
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
                  <span className="text-destructive">Save failed</span>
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
          ) : (
            <span className="text-muted-foreground">Read-only preview</span>
          )}

          <span className="flex items-center gap-1.5 border-l border-border pl-3 text-muted-foreground">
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

        {canEdit ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void persist()}
            disabled={saveState === "saving" || saveState === "saved"}
            className="h-6 gap-1 px-2 text-[11px]"
          >
            <Save className="h-3 w-3" />
            Save
          </Button>
        ) : null}
      </div>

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
          viewModeEnabled={!canEdit}
          onChange={canEdit ? handleChange : undefined}
          onPointerUpdate={handlePointerUpdate}
          theme={resolvedTheme === "dark" ? "dark" : "light"}
        />
      </div>
    </div>
  );
}
