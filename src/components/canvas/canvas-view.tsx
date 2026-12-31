"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  FilePlus,
  Loader2,
  PenTool,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createEmptyCanvasScene } from "@/lib/canvas/scene-helpers";
import {
  deleteCachedCanvas,
  loadCachedCanvas,
  loadCachedCanvasSummaries,
  saveCachedCanvas,
} from "@/lib/db/canvas-indexed-db";
import { cn } from "@/lib/utils";
import type { CanvasRecord, CanvasSummary } from "@/types/canvas";

// Excalidraw touches window/document on import, so it must stay client-only.
const CanvasEditor = dynamic(
  () => import("@/components/canvas/canvas-editor"),
  {
    ssr: false,
    loading: () => (
      <div className="flex flex-1 items-center justify-center gap-2 text-xs text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading canvas...
      </div>
    ),
  },
);

interface CanvasViewProps {
  selectedCanvasId?: string | null;
  onSelectCanvas?: (canvasId: string | null) => void;
}

/**
 * Multi-canvas whiteboard workspace with a docked Explorer pane matching NotesView
 * and a dynamically imported Excalidraw editor backed by PostgreSQL + IndexedDB cache.
 */
export function CanvasView({
  selectedCanvasId: controlledCanvasId,
  onSelectCanvas,
}: CanvasViewProps = {}) {
  const [summaries, setSummaries] = useState<CanvasSummary[]>([]);
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(
    null,
  );
  const selectedId =
    onSelectCanvas !== undefined
      ? (controlledCanvasId ?? null)
      : internalSelectedId;
  const setSelectedId = useCallback(
    (next: string | null | ((prev: string | null) => string | null)) => {
      if (typeof next === "function") {
        setInternalSelectedId((prev) => {
          const resolved = next(selectedId ?? prev);
          if (resolved !== (selectedId ?? prev)) {
            onSelectCanvas?.(resolved);
          }
          return resolved;
        });
      } else {
        setInternalSelectedId(next);
        onSelectCanvas?.(next);
      }
    },
    [onSelectCanvas, selectedId],
  );
  const [activeCanvas, setActiveCanvas] = useState<CanvasRecord | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingScene, setLoadingScene] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobilePane, setMobilePane] = useState<"list" | "editor">("list");
  const [titleDraft, setTitleDraft] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const effectiveFullscreen = isFullscreen && Boolean(activeCanvas);

  useEffect(() => {
    if (!effectiveFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [effectiveFullscreen]);

  const filteredSummaries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return q
      ? summaries.filter((item) => item.title.toLowerCase().includes(q))
      : summaries;
  }, [summaries, searchQuery]);

  // Helper to fetch the latest canvas list from PostgreSQL.
  const refreshSummaries = useCallback(async () => {
    try {
      const res = await fetch("/api/canvases", { cache: "no-store" });
      if (!res.ok) return null;
      const data = (await res.json()) as { canvases: CanvasSummary[] };
      setSummaries(data.canvases);
      return data.canvases;
    } catch {
      return null;
    }
  }, []);

  // Helper to fetch the latest single canvas scene from PostgreSQL.
  const refreshActiveCanvas = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/canvases/${encodeURIComponent(id)}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        if (res.status === 404) {
          return "not_found" as const;
        }
        return "error" as const;
      }
      const data = (await res.json()) as { canvas: CanvasRecord };
      setActiveCanvas((prev) => {
        if (prev && prev.id === data.canvas.id && prev.updatedAt > data.canvas.updatedAt) {
          return prev;
        }
        return data.canvas;
      });
      setTitleDraft(data.canvas.title);
      await saveCachedCanvas(data.canvas);
      return "ok" as const;
    } catch {
      return "error" as const;
    }
  }, []);

  // Initial list load: hydrate from IndexedDB first, then refresh from PostgreSQL API.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const cached = await loadCachedCanvasSummaries();
      if (!cancelled && cached.length > 0) {
        setSummaries(cached);
        setSelectedId((prev) => prev ?? cached[0].id);
      }

      try {
        const res = await fetch("/api/canvases", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to load canvases");
        const data = (await res.json()) as { canvases: CanvasSummary[] };
        if (cancelled) return;
        setSummaries(data.canvases);
        setSelectedId(
          selectedId && data.canvases.some((c) => c.id === selectedId)
            ? selectedId
            : (data.canvases[0]?.id ?? null),
        );
      } catch {
        // Stay gracefully on cached summaries when offline or DB unavailable.
      } finally {
        if (!cancelled) setLoadingList(false);
      }
    })();

    return () => {
      cancelled = true;
    };
    // Initial hydration only runs once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load selected canvas scene (IndexedDB cache first, then API).
  useEffect(() => {
    if (!selectedId) return;

    let cancelled = false;

    (async () => {
      setLoadingScene(true);
      const cached = await loadCachedCanvas(selectedId);
      if (!cancelled && cached) {
        setActiveCanvas(cached);
        setTitleDraft(cached.title);
      }

      try {
        const res = await fetch(`/api/canvases/${encodeURIComponent(selectedId)}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          if (res.status === 404 && !cached && !cancelled) {
            setActiveCanvas(null);
            setTitleDraft("");
          }
          return;
        }
        const data = (await res.json()) as { canvas: CanvasRecord };
        if (cancelled) return;
        setActiveCanvas(data.canvas);
        setTitleDraft(data.canvas.title);
        await saveCachedCanvas(data.canvas);
      } catch {
        // Keep cached scene active if offline.
      } finally {
        if (!cancelled) setLoadingScene(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  // Refetch summaries and active canvas when returning to the tab or coming back online.
  useEffect(() => {
    const handleSync = () => {
      if (document.hidden) return;
      if (typeof navigator !== "undefined" && !navigator.onLine) return;
      void refreshSummaries();
      if (selectedId) {
        void refreshActiveCanvas(selectedId);
      }
    };

    document.addEventListener("visibilitychange", handleSync);
    window.addEventListener("online", handleSync);
    return () => {
      document.removeEventListener("visibilitychange", handleSync);
      window.removeEventListener("online", handleSync);
    };
  }, [refreshActiveCanvas, refreshSummaries, selectedId]);

  const handleCreate = async () => {
    const id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `canvas-${Date.now()}`;
    const nowIso = new Date().toISOString();
    const optimistic: CanvasRecord = {
      id,
      title: "Untitled Canvas",
      scene: createEmptyCanvasScene(),
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    setSummaries((prev) => [
      {
        id: optimistic.id,
        title: optimistic.title,
        createdAt: optimistic.createdAt,
        updatedAt: optimistic.updatedAt,
      },
      ...prev,
    ]);
    setSelectedId(optimistic.id);
    setActiveCanvas(optimistic);
    setTitleDraft(optimistic.title);
    setMobilePane("editor");
    await saveCachedCanvas(optimistic);

    try {
      const res = await fetch("/api/canvases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: optimistic.id,
          title: optimistic.title,
          scene: optimistic.scene,
        }),
      });
      if (!res.ok) throw new Error("Failed to create canvas");
      const data = (await res.json()) as { canvas: CanvasRecord };
      await saveCachedCanvas(data.canvas);
      setSummaries((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                id: data.canvas.id,
                title: data.canvas.title,
                createdAt: data.canvas.createdAt,
                updatedAt: data.canvas.updatedAt,
              }
            : s,
        ),
      );
      setActiveCanvas(data.canvas);
    } catch {
      toast.error("Canvas created locally; server sync failed.");
    }
  };

  const handleRenameCommit = async () => {
    if (!activeCanvas) return;
    const trimmed = titleDraft.trim() || "Untitled Canvas";
    setTitleDraft(trimmed);
    if (trimmed === activeCanvas.title) return;

    const updated: CanvasRecord = {
      ...activeCanvas,
      title: trimmed,
      updatedAt: new Date().toISOString(),
    };
    setActiveCanvas(updated);
    setSummaries((prev) =>
      prev.map((s) =>
        s.id === updated.id
          ? { ...s, title: trimmed, updatedAt: updated.updatedAt }
          : s,
      ),
    );
    await saveCachedCanvas(updated);

    try {
      const res = await fetch(`/api/canvases/${encodeURIComponent(updated.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: trimmed }),
      });
      if (!res.ok) throw new Error("Failed to rename canvas");
    } catch {
      toast.error("Renamed locally; server sync failed.");
    }
  };

  const handleDelete = async (id: string) => {
    const remaining = summaries.filter((s) => s.id !== id);
    setSummaries(remaining);
    if (selectedId === id) {
      const nextId = remaining[0]?.id ?? null;
      setSelectedId(nextId);
      setActiveCanvas(null);
      setTitleDraft("");
      setIsFullscreen(false);
      setMobilePane("list");
    }
    await deleteCachedCanvas(id);

    try {
      const res = await fetch(`/api/canvases/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok && res.status !== 404) {
        throw new Error("Failed to delete canvas");
      }
    } catch {
      toast.error("Deleted locally; server sync failed.");
    }
  };

  const handleCanvasSaved = useCallback((updated: CanvasRecord) => {
    setSummaries((prev) =>
      prev
        .map((s) =>
          s.id === updated.id
            ? {
                id: updated.id,
                title: updated.title,
                createdAt: updated.createdAt,
                updatedAt: updated.updatedAt,
              }
            : s,
        )
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    );
  }, []);

  return (
    <div className="flex h-[calc(100vh-7.5rem)] w-full overflow-hidden rounded-lg border border-border bg-card">
      {/* Canvas Explorer Pane */}
      <aside
        aria-label="Canvas Explorer"
        className={cn(
          "w-full shrink-0 flex-col border-border bg-muted/15 lg:flex lg:w-[232px] lg:border-r",
          mobilePane === "editor" ? "hidden" : "flex",
        )}
      >
        <div className="flex h-10 items-center justify-between gap-2 border-b border-border px-2.5">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="truncate text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Canvases
            </span>
            <span className="tabular-nums text-[10px] text-muted-foreground/70">
              {summaries.length}
            </span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="New Canvas"
            aria-label="New Canvas"
            onClick={() => void handleCreate()}
            className="h-6 w-6 text-muted-foreground hover:text-foreground"
          >
            <FilePlus className="h-3.5 w-3.5" />
          </Button>
        </div>

        <div className="px-2 py-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2 left-2 h-3.5 w-3.5 text-muted-foreground/70" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter canvases..."
              aria-label="Search canvases"
              className="h-7 rounded-sm border-border/60 bg-background/60 pl-7 text-xs shadow-none focus-visible:border-ring"
            />
          </div>
        </div>

        <nav
          aria-label="Canvas list"
          className="taskry-thin-scroll flex-1 space-y-0.5 overflow-y-auto px-1.5 pb-3"
        >
          {loadingList && summaries.length === 0 ? (
            <div className="flex items-center justify-center gap-1.5 py-6 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Loading...
            </div>
          ) : filteredSummaries.length === 0 ? (
            <p className="px-2 py-6 text-center text-xs text-muted-foreground">
              {summaries.length === 0
                ? "No canvases yet."
                : "No matching canvases."}
            </p>
          ) : (
            filteredSummaries.map((item) => {
              const isSelected = selectedId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    setMobilePane("editor");
                  }}
                  title={item.title}
                  aria-current={isSelected ? "page" : undefined}
                  className={cn(
                    "group flex w-full items-center gap-2 rounded-sm px-2 py-1 text-left text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                    isSelected
                      ? "bg-accent font-medium text-accent-foreground"
                      : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
                  )}
                >
                  <PenTool
                    className={cn(
                      "h-3.5 w-3.5 shrink-0 transition-colors",
                      isSelected
                        ? "text-foreground"
                        : "text-muted-foreground/65 group-hover:text-muted-foreground",
                    )}
                  />
                  <span className="min-w-0 flex-1 truncate">{item.title}</span>
                </button>
              );
            })
          )}
        </nav>
      </aside>

      {/* Main Excalidraw Pane */}
      <section
        aria-label={effectiveFullscreen ? "Fullscreen canvas" : "Canvas editor"}
        className={cn(
          effectiveFullscreen
            ? "fixed inset-0 z-[45] flex h-dvh w-screen flex-col bg-background"
            : cn(
                "min-h-0 min-w-0 flex-1 flex-col lg:flex",
                mobilePane === "list" ? "hidden" : "flex",
              ),
        )}
      >
        {!activeCanvas ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
            {loadingScene ? (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading canvas...
              </div>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">
                  Select a canvas or create a new Excalidraw board.
                </p>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => void handleCreate()}
                >
                  <FilePlus className="h-4 w-4" />
                  Create First Canvas
                </Button>
              </>
            )}
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-border px-2.5 sm:px-4">
              {!effectiveFullscreen ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label="Back to canvas list"
                  onClick={() => setMobilePane("list")}
                  className="h-7 shrink-0 px-1.5 lg:hidden"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span className="text-xs">Canvases</span>
                </Button>
              ) : null}

              <Input
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                onBlur={() => void handleRenameCommit()}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.currentTarget.blur();
                  }
                }}
                placeholder="Canvas title..."
                aria-label="Canvas title"
                className="h-8 min-w-0 flex-1 border-transparent bg-transparent px-1 text-sm font-semibold shadow-none focus-visible:border-input sm:text-[15px]"
              />

              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Delete ${activeCanvas.title}`}
                onClick={() => void handleDelete(activeCanvas.id)}
                className="h-7 w-7"
              >
                <Trash2 className="h-3.5 w-3.5 text-destructive" />
              </Button>
            </div>

            <CanvasEditor
              key={activeCanvas.id}
              canvas={activeCanvas}
              isFullscreen={effectiveFullscreen}
              onToggleFullscreen={() => setIsFullscreen((prev) => !prev)}
              onSaved={handleCanvasSaved}
              onRequestRefresh={() => void refreshActiveCanvas(activeCanvas.id)}
            />
          </div>
        )}
      </section>
    </div>
  );
}
