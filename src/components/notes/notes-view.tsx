"use client";

import { useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Bold,
  CheckSquare,
  Code,
  Heading2,
  Italic,
  List,
  Pin,
  PinOff,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { Note } from "@/types/taskry";

interface NotesViewProps {
  notes: Note[];
  onCreateNote: (input?: { title?: string; content?: string }) => string;
  onUpdateNote: (noteId: string, patch: Partial<Note>) => void;
  onDeleteNote: (noteId: string) => void;
  onTogglePinned: (noteId: string) => void;
}

/** Dedicated Notes workspace with search, pin sorting, and always-split Markdown editor. */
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
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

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

  const handleCreate = () => {
    const newId = onCreateNote({ title: "Untitled Note", content: "" });
    setSelectedNoteId(newId);
  };

  const insertMarkdown = (prefix: string, suffix = "") => {
    if (!activeNote) return;
    const el = textareaRef.current;
    const current = activeNote.content;
    if (!el) {
      onUpdateNote(activeNote.id, { content: `${current}${prefix}${suffix}` });
      return;
    }

    const start = el.selectionStart ?? current.length;
    const end = el.selectionEnd ?? current.length;
    const selected = current.slice(start, end);
    const nextContent =
      current.slice(0, start) +
      prefix +
      selected +
      suffix +
      current.slice(end);

    onUpdateNote(activeNote.id, { content: nextContent });
    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + prefix.length + selected.length + suffix.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const wordCount = activeNote
    ? activeNote.content.trim().split(/\s+/).filter(Boolean).length
    : 0;

  return (
    <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-[240px_1fr]">
      {/* Notes List & Search */}
      <aside className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3">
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
                  onClick={() => setSelectedNoteId(note.id)}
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

      {/* Markdown Editor Pane */}
      <section className="flex min-h-[calc(100vh-8rem)] flex-col rounded-lg border border-border bg-card p-4">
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
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <Input
                value={activeNote.title}
                onChange={(e) =>
                  onUpdateNote(activeNote.id, { title: e.target.value })
                }
                placeholder="Note title..."
                aria-label="Note title"
                className="h-9 flex-1 border-transparent bg-transparent px-1 text-base font-semibold shadow-none focus-visible:border-input"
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
                    }
                  }}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>

            {/* Markdown Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-muted/30 px-2 py-1.5">
              <div className="flex flex-wrap items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Heading"
                  onClick={() => insertMarkdown("## ")}
                >
                  <Heading2 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Bold"
                  onClick={() => insertMarkdown("**", "**")}
                >
                  <Bold className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Italic"
                  onClick={() => insertMarkdown("*", "*")}
                >
                  <Italic className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Bullet list"
                  onClick={() => insertMarkdown("- ")}
                >
                  <List className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Checklist"
                  onClick={() => insertMarkdown("- [ ] ")}
                >
                  <CheckSquare className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Code block"
                  onClick={() => insertMarkdown("```\n", "\n```")}
                >
                  <Code className="h-3.5 w-3.5" />
                </Button>
              </div>
              <span className="px-2 text-[11px] font-medium text-muted-foreground">
                Split View (Markdown + Preview)
              </span>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-2">
              <Textarea
                ref={textareaRef}
                value={activeNote.content}
                onChange={(e) =>
                  onUpdateNote(activeNote.id, { content: e.target.value })
                }
                placeholder="Write your note in Markdown..."
                aria-label="Note Markdown content"
                className="min-h-[440px] flex-1 resize-none font-mono text-sm leading-relaxed"
              />

              <div className="taskry-markdown min-h-[440px] overflow-y-auto rounded-md border border-border bg-muted/20 p-4">
                {activeNote.content.trim() ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {activeNote.content}
                  </ReactMarkdown>
                ) : (
                  <p className="text-muted-foreground">
                    Nothing to preview yet.
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>{wordCount} words</span>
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
