"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, Pin, PinOff, Plus, Search, Trash2 } from "lucide-react";
import { MarkdownPreview } from "@/components/notes/markdown-preview";
import { NotesSlashMenu } from "@/components/notes/notes-slash-menu";
import { NotesTocPanel } from "@/components/notes/notes-toc-panel";
import {
  NotesToolbar,
  type NotesViewMode,
} from "@/components/notes/notes-toolbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  detectActiveTrigger,
  extractHeadings,
  filterSlashCommands,
  indentLines,
  insertBlockTemplate,
  toggleInlineWrap,
  toggleLinePrefix,
  type ActiveTrigger,
  type MarkdownHeading,
  type SlashCommandItem,
} from "@/lib/utils/markdown-helpers";
import type { Note } from "@/types/taskry";

interface NotesViewProps {
  notes: Note[];
  onCreateNote: (input?: { title?: string; content?: string }) => string;
  onUpdateNote: (noteId: string, patch: Partial<Note>) => void;
  onDeleteNote: (noteId: string) => void;
  onTogglePinned: (noteId: string) => void;
}

/**
 * Rich Markdown Notes workspace with formatting toolbar, slash menu, wiki links,
 * GitHub callouts, collapsible toggles, Table of Contents, and Write/Split/Preview modes.
 */
export function NotesView({
  notes,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
  onTogglePinned,
}: NotesViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(
    () => notes[0]?.id ?? null,
  );
  const [viewMode, setViewMode] = useState<NotesViewMode>(() =>
    typeof window !== "undefined" && window.innerWidth < 768
      ? "write"
      : "split",
  );
  const [mobilePane, setMobilePane] = useState<"list" | "editor">("list");
  const [spellCheck, setSpellCheck] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  const [trigger, setTrigger] = useState<ActiveTrigger | null>(null);
  const [menuIndex, setMenuIndex] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const previewContainerRef = useRef<HTMLDivElement | null>(null);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matching = q
      ? notes.filter(
          (note) =>
            note.title.toLowerCase().includes(q) ||
            note.content.toLowerCase().includes(q),
        )
      : notes;

    return [...matching].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [notes, searchQuery]);

  const activeNote =
    filteredNotes.find((n) => n.id === selectedNoteId) ??
    notes.find((n) => n.id === selectedNoteId) ??
    filteredNotes[0] ??
    null;

  const headings = useMemo(
    () => (activeNote ? extractHeadings(activeNote.content) : []),
    [activeNote],
  );

  const slashItems = useMemo(
    () => (trigger?.type === "slash" ? filterSlashCommands(trigger.query) : []),
    [trigger],
  );

  const wikiItems = useMemo(() => {
    if (trigger?.type !== "wiki") return [];
    const q = trigger.query.trim().toLowerCase();
    return notes
      .filter((n) => n.id !== activeNote?.id)
      .filter((n) => !q || (n.title || "Untitled Note").toLowerCase().includes(q))
      .slice(0, 12)
      .map((n) => ({ id: n.id, title: n.title || "Untitled Note" }));
  }, [trigger, notes, activeNote]);

  // Ctrl/Cmd + Shift + M toggles between split and preview/write
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.shiftKey &&
        event.key.toLowerCase() === "m"
      ) {
        event.preventDefault();
        setViewMode((prev) =>
          prev === "write" ? "split" : prev === "split" ? "preview" : "write",
        );
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleCreate = () => {
    const newId = onCreateNote({ title: "Untitled Note", content: "" });
    setSelectedNoteId(newId);
    setMobilePane("editor");
    setTrigger(null);
  };

  const applyTextareaEdit = useCallback(
    (nextValue: string, nextStart: number, nextEnd: number = nextStart) => {
      if (!activeNote) return;
      onUpdateNote(activeNote.id, { content: nextValue });
      requestAnimationFrame(() => {
        const el = textareaRef.current;
        if (!el) return;
        el.focus();
        el.setSelectionRange(nextStart, nextEnd);
      });
    },
    [activeNote, onUpdateNote],
  );

  const handleWrapSelection = useCallback(
    (prefix: string, suffix: string = prefix, placeholder = "text") => {
      const el = textareaRef.current;
      if (!activeNote || !el) return;
      const result = toggleInlineWrap(
        activeNote.content,
        el.selectionStart,
        el.selectionEnd,
        prefix,
        suffix,
        placeholder,
      );
      applyTextareaEdit(result.value, result.selectionStart, result.selectionEnd);
    },
    [activeNote, applyTextareaEdit],
  );

  const handleToggleLinePrefix = useCallback(
    (prefix: string) => {
      const el = textareaRef.current;
      if (!activeNote || !el) return;
      const result = toggleLinePrefix(
        activeNote.content,
        el.selectionStart,
        el.selectionEnd,
        prefix,
      );
      applyTextareaEdit(result.value, result.selectionStart, result.selectionEnd);
    },
    [activeNote, applyTextareaEdit],
  );

  const handleInsertBlock = useCallback(
    (template: string, cursorOffset = 0) => {
      const el = textareaRef.current;
      if (!activeNote || !el) return;
      const result = insertBlockTemplate(
        activeNote.content,
        el.selectionStart,
        el.selectionEnd,
        template,
        cursorOffset,
      );
      applyTextareaEdit(result.value, result.selectionStart, result.selectionEnd);
      setTrigger(null);
    },
    [activeNote, applyTextareaEdit],
  );

  const handleSelectSlash = useCallback(
    (item: SlashCommandItem) => {
      if (!activeNote || !trigger) return;
      const next =
        activeNote.content.slice(0, trigger.start) +
        item.insert +
        activeNote.content.slice(trigger.end);
      const caret =
        trigger.start + item.insert.length + (item.cursorOffset ?? 0);
      applyTextareaEdit(next, caret);
      setTrigger(null);
      setMenuIndex(0);
    },
    [activeNote, trigger, applyTextareaEdit],
  );

  const handleSelectWiki = useCallback(
    (title: string) => {
      if (!activeNote || !trigger) return;
      const insertion = `[[${title}]]`;
      const next =
        activeNote.content.slice(0, trigger.start) +
        insertion +
        activeNote.content.slice(trigger.end);
      applyTextareaEdit(next, trigger.start + insertion.length);
      setTrigger(null);
      setMenuIndex(0);
    },
    [activeNote, trigger, applyTextareaEdit],
  );

  const handleEditorChange = (value: string, cursorPos: number) => {
    if (!activeNote) return;
    onUpdateNote(activeNote.id, { content: value });
    const detected = detectActiveTrigger(value, cursorPos);
    setTrigger(detected);
    setMenuIndex(0);
  };

  const handleEditorKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    if (trigger) {
      const itemsLength =
        trigger.type === "slash" ? slashItems.length : wikiItems.length;

      if (event.key === "Escape") {
        event.preventDefault();
        setTrigger(null);
        return;
      }

      if (itemsLength > 0 && event.key === "ArrowDown") {
        event.preventDefault();
        setMenuIndex((prev) => (prev + 1) % itemsLength);
        return;
      }

      if (itemsLength > 0 && event.key === "ArrowUp") {
        event.preventDefault();
        setMenuIndex((prev) => (prev - 1 + itemsLength) % itemsLength);
        return;
      }

      if (itemsLength > 0 && (event.key === "Enter" || event.key === "Tab")) {
        event.preventDefault();
        const safeIdx = Math.min(menuIndex, itemsLength - 1);
        if (trigger.type === "slash") {
          handleSelectSlash(slashItems[safeIdx]);
        } else {
          handleSelectWiki(wikiItems[safeIdx].title);
        }
        return;
      }
    }

    if (event.key === "Tab" && activeNote) {
      event.preventDefault();
      const el = event.currentTarget;
      const result = indentLines(
        activeNote.content,
        el.selectionStart,
        el.selectionEnd,
        event.shiftKey,
      );
      applyTextareaEdit(result.value, result.selectionStart, result.selectionEnd);
    }
  };

  const handleOpenNoteByTitle = (title: string) => {
    const target = notes.find(
      (n) => (n.title || "Untitled Note").trim().toLowerCase() === title.trim().toLowerCase(),
    );
    if (target) {
      setSelectedNoteId(target.id);
      setTrigger(null);
    }
  };

  const handleJumpToHeading = (heading: MarkdownHeading) => {
    if (viewMode === "write") {
      const el = textareaRef.current;
      if (!el || !activeNote) return;
      const lines = activeNote.content.split(/\r?\n/);
      const offset = lines
        .slice(0, heading.line)
        .reduce((acc, line) => acc + line.length + 1, 0);
      el.focus();
      el.setSelectionRange(offset, offset);
      return;
    }

    const container = previewContainerRef.current;
    if (!container) return;
    const target = container.querySelector<HTMLElement>(
      `[id="${CSS.escape(heading.id)}"]`,
    );
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const wordCount = activeNote
    ? activeNote.content.trim().split(/\s+/).filter(Boolean).length
    : 0;

  return (
    <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-[240px_1fr]">
      {/* Notes List & Search */}
      <aside
        className={cn(
          "flex-col gap-3 rounded-lg border border-border bg-card p-3 lg:flex",
          mobilePane === "editor" ? "hidden" : "flex",
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Notes ({notes.length})</h2>
          <Button type="button" size="sm" onClick={handleCreate}>
            <Plus className="h-3.5 w-3.5" />
            New Note
          </Button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes..."
            aria-label="Search notes"
            className="h-8 pl-8 text-xs"
          />
        </div>

        <div className="max-h-[60vh] space-y-1.5 overflow-y-auto">
          {filteredNotes.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">
              {notes.length === 0
                ? "No notes yet. Create one!"
                : "No notes match your search."}
            </p>
          ) : (
            filteredNotes.map((note) => {
              const isSelected = activeNote?.id === note.id;
              return (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => {
                    setSelectedNoteId(note.id);
                    setMobilePane("editor");
                    setTrigger(null);
                  }}
                  className={cn(
                    "flex w-full flex-col gap-1 rounded-md border px-2.5 py-2 text-left transition-colors",
                    isSelected
                      ? "border-primary/50 bg-accent text-accent-foreground"
                      : "border-transparent hover:bg-accent/50",
                  )}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="truncate text-sm font-medium">
                      {note.title || "Untitled Note"}
                    </span>
                    {note.pinned ? (
                      <Pin className="h-3 w-3 shrink-0 text-primary" />
                    ) : null}
                  </div>
                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {note.content.trim() || "Empty note"}
                  </p>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Rich Markdown Editor Pane */}
      <section
        className={cn(
          "min-h-[calc(100vh-8rem)] flex-col rounded-lg border border-border bg-card p-3 sm:p-4 lg:flex",
          mobilePane === "list" ? "hidden" : "flex",
        )}
      >
        {!activeNote ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
            <p className="text-sm text-muted-foreground">
              Select a note or create a new Markdown note.
            </p>
            <Button type="button" onClick={handleCreate}>
              <Plus className="h-4 w-4" />
              Create First Note
            </Button>
          </div>
        ) : (
          <div className="flex flex-1 flex-col gap-3">
            <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label="Back to notes list"
                onClick={() => setMobilePane("list")}
                className="h-8 shrink-0 px-1.5 lg:hidden"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="text-xs">Notes</span>
              </Button>
              <Input
                value={activeNote.title}
                onChange={(e) =>
                  onUpdateNote(activeNote.id, { title: e.target.value })
                }
                placeholder="Note title..."
                aria-label="Note title"
                className="h-9 min-w-0 flex-1 border-transparent bg-transparent px-1 text-base font-semibold shadow-none focus-visible:border-input"
              />

              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant={activeNote.pinned ? "secondary" : "ghost"}
                  size="icon"
                  aria-label={activeNote.pinned ? "Unpin note" : "Pin note"}
                  onClick={() => onTogglePinned(activeNote.id)}
                >
                  {activeNote.pinned ? (
                    <PinOff className="h-4 w-4" />
                  ) : (
                    <Pin className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${activeNote.title || "note"}`}
                  onClick={() => {
                    onDeleteNote(activeNote.id);
                    if (selectedNoteId === activeNote.id) {
                      setSelectedNoteId(null);
                      setMobilePane("list");
                    }
                  }}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>

            <NotesToolbar
              viewMode={viewMode}
              spellCheck={spellCheck}
              tocOpen={tocOpen}
              headingCount={headings.length}
              onViewModeChange={(mode) => {
                setViewMode(mode);
                if (mode === "preview") setTrigger(null);
              }}
              onToggleSpellCheck={() => setSpellCheck((prev) => !prev)}
              onToggleToc={() => setTocOpen((prev) => !prev)}
              onWrapSelection={handleWrapSelection}
              onToggleLinePrefix={handleToggleLinePrefix}
              onInsertBlock={handleInsertBlock}
            />

            <div className="flex flex-1 flex-col gap-3 md:flex-row">
              {tocOpen ? (
                <NotesTocPanel
                  headings={headings}
                  onJumpToHeading={handleJumpToHeading}
                />
              ) : null}

              <div
                className={cn(
                  "grid flex-1 gap-4",
                  viewMode === "split"
                    ? "grid-cols-1 md:grid-cols-2"
                    : "grid-cols-1",
                )}
              >
                {viewMode !== "preview" ? (
                  <div className="relative flex min-h-[440px] flex-1 flex-col">
                    <Textarea
                      ref={textareaRef}
                      spellCheck={spellCheck}
                      value={activeNote.content}
                      onChange={(e) =>
                        handleEditorChange(
                          e.target.value,
                          e.target.selectionStart,
                        )
                      }
                      onKeyDown={handleEditorKeyDown}
                      onBlur={() => setTrigger(null)}
                      placeholder="Write in Markdown... Type / for commands or [[ to link a note."
                      aria-label="Note Markdown content"
                      className="min-h-[440px] flex-1 resize-none font-sans text-sm leading-[1.65]"
                    />
                    {trigger ? (
                      <NotesSlashMenu
                        mode={trigger.type}
                        slashItems={slashItems}
                        wikiItems={wikiItems}
                        selectedIndex={menuIndex}
                        onSelectSlash={handleSelectSlash}
                        onSelectWiki={handleSelectWiki}
                        onHoverIndex={setMenuIndex}
                      />
                    ) : null}
                  </div>
                ) : null}

                {viewMode !== "write" ? (
                  <div
                    ref={previewContainerRef}
                    className="min-h-[440px] overflow-y-auto rounded-md border border-border bg-muted/20 p-4"
                  >
                    <MarkdownPreview
                      content={activeNote.content}
                      onOpenNoteTitle={handleOpenNoteByTitle}
                    />
                  </div>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
              <span>
                {wordCount} words · Type <code>/</code> for blocks ·{" "}
                <code>[[</code> for note links
              </span>
              <span>
                Updated {new Date(activeNote.updatedAt).toLocaleString()}
              </span>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
