"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Eye, Lock, Loader2, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { CanvasRecord } from "@/types/canvas";
import type { ShareAccess } from "@/types/share";

const SharedCanvasSurface = dynamic(
  () => import("@/components/share/shared-canvas-surface"),
  {
    ssr: false,
    loading: () => (
      <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading canvas...
      </div>
    ),
  },
);

interface SharedCanvasClientProps {
  token: string;
}

interface SharedCanvasResponse {
  share: {
    resourceType: "canvas";
    access: ShareAccess;
    updatedAt: string;
  };
  canvas: CanvasRecord;
}

/** Public standalone client shell for `/share/canvas/[token]`. */
export function SharedCanvasClient({ token }: SharedCanvasClientProps) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [access, setAccess] = useState<ShareAccess>("view");
  const [canvas, setCanvas] = useState<CanvasRecord | null>(null);

  const fetchSharedCanvas = useCallback(async () => {
    try {
      const response = await fetch(
        `/api/share/${encodeURIComponent(token)}`,
        { cache: "no-store" },
      );

      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        setErrorMessage(
          body?.error || "This shared canvas link is invalid or has been revoked.",
        );
        setStatus("error");
        return null;
      }

      const data = (await response.json()) as SharedCanvasResponse;
      setAccess(data.share.access);
      setCanvas(data.canvas);
      setStatus("ready");
      return data.canvas;
    } catch {
      setErrorMessage("Could not load shared canvas. Please try again.");
      setStatus("error");
      return null;
    }
  }, [token]);

  useEffect(() => {
    let active = true;
    void (async () => {
      if (!active) return;
      await fetchSharedCanvas();
    })();
    return () => {
      active = false;
    };
  }, [fetchSharedCanvas]);

  if (status === "loading") {
    return (
      <main className="flex h-dvh flex-col items-center justify-center bg-background p-6 text-sm text-muted-foreground">
        <Loader2 className="mb-3 h-5 w-5 animate-spin" />
        Loading shared canvas...
      </main>
    );
  }

  if (status === "error" || !canvas) {
    return (
      <main className="flex h-dvh flex-col items-center justify-center bg-background p-6 text-center">
        <div className="max-w-sm space-y-3 rounded-lg border border-border bg-card p-6">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="text-base font-semibold">Canvas unavailable</h1>
          <p className="text-xs text-muted-foreground">{errorMessage}</p>
          <div className="pt-1">
            <Link
              href="/login"
              className="text-xs font-medium text-primary hover:underline"
            >
              Owner sign in
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex h-dvh flex-col bg-background">
      <header className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="shrink-0 text-xs font-semibold tracking-tight text-muted-foreground">
            Taskry
          </span>
          <span className="h-4 w-px bg-border" />
          <h1 className="truncate text-sm font-medium text-foreground">
            {canvas.title}
          </h1>
        </div>

        <Badge variant="muted" className="shrink-0 gap-1 text-[11px]">
          {access === "edit" ? (
            <>
              <Pencil className="h-3 w-3" />
              Can edit
            </>
          ) : (
            <>
              <Eye className="h-3 w-3" />
              View only
            </>
          )}
        </Badge>
      </header>

      <div className="flex min-h-0 flex-1 flex-col">
        <SharedCanvasSurface
          token={token}
          access={access}
          canvas={canvas}
          onRequestRefresh={fetchSharedCanvas}
        />
      </div>
    </main>
  );
}
