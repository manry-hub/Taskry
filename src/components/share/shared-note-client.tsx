"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Loader2,
  Lock,
  Pencil,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import { MarkdownLiveEditor } from "@/components/notes/markdown-live-editor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCanvasSaveTime } from "@/lib/canvas/scene-helpers";
import type { ShareAccess } from "@/types/share";

interface SharedNoteData {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
}

interface SharedNoteResponse {
  share: {
    resourceType: "note";
    access: ShareAccess;
    updatedAt: string;
  };
  note: SharedNoteData;
}

type SaveState = "saved" | "dirty" | "saving" | "error";

const NOTE_AUTOSAVE_DELAY_MS = 1200;

interface SharedNoteClientProps {
  token: string;
}

/** Public standalone viewer/editor for `/share/notes/[token]`. */
export function SharedNoteClient({ token }: SharedNoteClientProps) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [access, setAccess] = useState<ShareAccess>("view");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);

  const latestRef = useRef({ title: "", content: "" });
  const lastSavedRef = useRef({ title: "", content: "" });
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSavingRef = useRef(false);

  const canEdit = access === "edit";

  const fetchSharedNote = useCallback(async () => {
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
          body?.error || "This shared note link is invalid or has been revoked.",
        );
        setStatus("error");
        return;
      }

      const data = (await response.json()) as SharedNoteResponse;
      setAccess(data.share.access);
      setTitle(data.note.title);
      setContent(data.note.content);
      latestRef.current = {
        title: data.note.title,
        content: data.note.content,
      };
      lastSavedRef.current = {
        title: data.note.title,
        content: data.note.content,
      };
      setLastSavedAt(
        data.note.updatedAt ? new Date(data.note.updatedAt) : null,
      );
      setStatus("ready");
    } catch {
      setErrorMessage("Could not load shared note. Please try again.");
      setStatus("error");
    }
  }, [token]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      if (cancelled) return;
      await fetchSharedNote();
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchSharedNote]);

  const persist = useCallback(
    async (options?: { keepalive?: boolean }) => {
      if (!canEdit || isSavingRef.current) return;
      const current = latestRef.current;
      const saved = lastSavedRef.current;
      if (current.title === saved.title && current.content === saved.content) {
        setSaveState("saved");
        return;
      }

      isSavingRef.current = true;
      setSaveState("saving");
      try {
        const response = await fetch(
          `/api/share/${encodeURIComponent(token)}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: current.title,
              content: current.content,
            }),
            keepalive: options?.keepalive,
          },
        );

        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(data?.error || `Save failed (${response.status})`);
        }

        const data = (await response.json()) as { note: SharedNoteData };
        lastSavedRef.current = {
          title: data.note.title,
          content: data.note.content,
        };
        setLastSavedAt(new Date(data.note.updatedAt));
        setSaveState("saved");
      } catch (error) {
        setSaveState("error");
        toast.error(
          error instanceof Error ? error.message : "Failed to save note.",
        );
      } finally {
        isSavingRef.current = false;
      }
    },
    [canEdit, token],
  );

  const scheduleSave = useCallback(() => {
    if (!canEdit) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setSaveState("dirty");
    saveTimerRef.current = setTimeout(() => {
      saveTimerRef.current = null;
      void persist();
    }, NOTE_AUTOSAVE_DELAY_MS);
  }, [canEdit, persist]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
        void persist({ keepalive: true });
      }
    };
  }, [persist]);

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle);
    latestRef.current = { ...latestRef.current, title: nextTitle };
    scheduleSave();
  };

  const handleContentChange = (nextContent: string) => {
    setContent(nextContent);
    latestRef.current = { ...latestRef.current, content: nextContent };
    scheduleSave();
  };

  if (status === "loading") {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center bg-background p-6 text-sm text-muted-foreground">
        <Loader2 className="mb-3 h-5 w-5 animate-spin" />
        Loading shared note...
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center bg-background p-6 text-center">
        <div className="max-w-sm space-y-3 rounded-lg border border-border bg-card p-6">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="text-base font-semibold">Note unavailable</h1>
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
    <main className="flex min-h-dvh flex-col bg-background">
      <header className="sticky top-0 z-10 flex h-11 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="shrink-0 text-xs font-semibold tracking-tight text-muted-foreground">
            Taskry
          </span>
          <span className="h-4 w-px bg-border" />
          <span className="truncate text-sm font-medium text-foreground">
            {title.trim() || "Untitled Note"}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          {canEdit ? (
            <div className="hidden items-center gap-1.5 text-[11px] sm:flex">
              {saveState === "saving" ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                  <span className="text-muted-foreground">Saving...</span>
                </>
              ) : saveState === "dirty" ? (
                <>
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  <span className="text-amber-500">Unsaved</span>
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
          ) : null}

          <Badge variant="muted" className="gap-1 text-[11px]">
            {canEdit ? (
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

          {canEdit ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void persist()}
              disabled={saveState === "saving" || saveState === "saved"}
              className="h-7 gap-1 px-2.5 text-xs"
            >
              <Save className="h-3.5 w-3.5" />
              Save
            </Button>
          ) : null}
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8">
        {canEdit ? (
          <div className="flex flex-1 flex-col gap-4">
            <Input
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Note title..."
              aria-label="Note title"
              className="h-auto border-transparent bg-transparent px-0 text-2xl font-bold tracking-tight shadow-none focus-visible:border-transparent focus-visible:ring-0"
            />
            <div className="min-h-[60vh] flex-1 rounded-lg border border-border bg-card p-3 sm:p-4">
              <MarkdownLiveEditor
                value={content}
                spellCheck={false}
                placeholder="Start writing markdown..."
                ariaLabel="Shared note editor"
                onChange={handleContentChange}
                onTriggerChange={() => undefined}
                onOpenNoteTitle={() => undefined}
              />
            </div>
          </div>
        ) : (
          <article className="space-y-4">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {title.trim() || "Untitled Note"}
            </h1>
            {lastSavedAt ? (
              <p className="text-xs text-muted-foreground">
                Last updated {lastSavedAt.toLocaleString()}
              </p>
            ) : null}
            <div className="border-t border-border pt-5 text-sm leading-7 text-foreground [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-4 [&_blockquote]:italic [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_h1]:mt-6 [&_h1]:text-xl [&_h1]:font-bold [&_h2]:mt-5 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:text-base [&_h3]:font-semibold [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-3 [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:border [&_pre]:border-border [&_pre]:bg-muted/50 [&_pre]:p-3 [&_table]:my-3 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-border [&_td]:px-2.5 [&_td]:py-1.5 [&_th]:border [&_th]:border-border [&_th]:bg-muted/40 [&_th]:px-2.5 [&_th]:py-1.5 [&_th]:text-left [&_ul]:list-disc [&_ul]:pl-5">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {content || "*This note is currently empty.*"}
              </ReactMarkdown>
            </div>
          </article>
        )}
      </div>
    </main>
  );
}
