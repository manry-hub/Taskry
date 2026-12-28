"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  FilePlus,
  Folder,
  ListTree,
  SpellCheck,
  Trash2,
} from "lucide-react";
import {
  MarkdownLiveEditor,
  type CaretCoords,
  type MarkdownLiveEditorHandle,
} from "@/components/notes/markdown-live-editor";
import { NotesExplorerPane } from "@/components/notes/notes-explorer-pane";
import { NotesSlashMenu } from "@/components/notes/notes-slash-menu";
import { NotesTocPanel } from "@/components/notes/notes-toc-panel";
import { ShareDialog } from "@/components/share/share-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  buildNoteFileTree,
  collectFolderPaths,
  isInFolderTree,
  normalizeFolderPath,
  renameFolderPath,
} from "@/lib/notes/folder-tree";
import { cn } from "@/lib/utils";
import {
  extractHeadings,
  filterSlashCommands,
  type ActiveTrigger,
  type MarkdownHeading,
  type SlashCommandItem,
} from "@/lib/utils/markdown-helpers";
import type { Note } from "@/types/taskry";

interface NotesViewProps {
  notes: Note[];
  selectedNoteId?: string | null;
  onSelectNote?: (noteId: string | null) => void;
  onCreateNote: (input?: {
    title?: string;
    content?: string;
    folder?: string | null;
  }) => string;
  onUpdateNote: (noteId: string, patch: Partial<Note>) => void;
  onDeleteNote: (noteId: string) => void;
}

/**
 * Obsidian-style Markdown Notes workspace with a docked hierarchical File Explorer pane,
 * unified Live Preview editor, slash command menu, clickable wiki links, and Outline (TOC).
 */
export function NotesView({
  notes,
  selectedNoteId: controlledNoteId,
  onSelectNote,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
}: NotesViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [internalSelectedNoteId, setInternalSelectedNoteId] = useState<
    string | null
  >(() => notes[0]?.id ?? null);
  const selectedNoteId =
    onSelectNote !== undefined
      ? (controlledNoteId ?? null)
      : internalSelectedNoteId;
  const setSelectedNoteId = useCallback(
    (noteId: string | null) => {
      setInternalSelectedNoteId(noteId);
      onSelectNote?.(noteId);
    },
    [onSelectNote],
  );

  const [mobilePane, setMobilePane] = useState<"list" | "editor">("list");
  const [spellCheck, setSpellCheck] = useState(false);
  const [tocOpen, setTocOpen] = useState(true);
  const [trigger, setTrigger] = useState<ActiveTrigger | null>(null);
  const [menuCoords, setMenuCoords] = useState<CaretCoords | null>(null);
  const [menuIndex, setMenuIndex] = useState(0);
  const [extraFolders, setExtraFolders] = useState<string[]>([]);
  const [collapsedFolders, setCollapsedFolders] = useState<Set<string>>(
    () => new Set(),
  );

  const editorRef = useRef<MarkdownLiveEditorHandle | null>(null);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return q
      ? notes.filter(
          (note) =>
            note.title.toLowerCase().includes(q) ||
            note.content.toLowerCase().includes(q) ||
            (note.folder ?? "").toLowerCase().includes(q),
        )
      : notes;
  }, [notes, searchQuery]);

  const allFolderPaths = useMemo(
    () => collectFolderPaths(notes, extraFolders),
    [notes, extraFolders],
  );

  const fileTree = useMemo(
    () =>
      buildNoteFileTree(filteredNotes, searchQuery.trim() ? [] : extraFolders),
    [filteredNotes, extraFolders, searchQuery],
  );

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

  const clearTrigger = useCallback(() => {
    setTrigger(null);
    setMenuCoords(null);
    setMenuIndex(0);
  }, []);

  const expandFolder = useCallback((path: string) => {
    setCollapsedFolders((prev) => {
      if (!prev.has(path)) return prev;
      const next = new Set(prev);
      next.delete(path);
      return next;
    });
  }, []);

  const toggleFolder = useCallback((path: string) => {
    setCollapsedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }, []);

  const handleCreateNote = (folder: string | null = null) => {
    const normFolder = normalizeFolderPath(folder);
    const newId = onCreateNote({
      title: "Untitled Note",
      content: "",
      folder: normFolder,
    });
    if (normFolder) expandFolder(normFolder);
    setSelectedNoteId(newId);
    setMobilePane("editor");
    clearTrigger();
  };

  const handleCreateFolder = (path: string) => {
    setExtraFolders((prev) => (prev.includes(path) ? prev : [...prev, path]));
    expandFolder(path);
  };

  const handleRenameFolder = (oldPath: string, nextPath: string) => {
    for (const note of notes) {
      if (isInFolderTree(note.folder, oldPath)) {
        onUpdateNote(note.id, {
          folder: renameFolderPath(note.folder, oldPath, nextPath),
        });
      }
    }
    setExtraFolders((prev) =>
      prev.map((f) => renameFolderPath(f, oldPath, nextPath) ?? f),
    );
    expandFolder(nextPath);
  };

  const handleRemoveFolder = (folderPath: string) => {
    for (const note of notes) {
      if (isInFolderTree(note.folder, folderPath)) {
        onUpdateNote(note.id, { folder: null });
      }
    }
    setExtraFolders((prev) =>
      prev.filter((f) => !isInFolderTree(f, folderPath)),
    );
  };

  const handleMoveNoteToFolder = (
    noteId: string,
    targetFolder: string | null,
  ) => {
    const norm = normalizeFolderPath(targetFolder);
    onUpdateNote(noteId, { folder: norm });
    if (norm) expandFolder(norm);
  };

  const handleSelectSlash = useCallback(
    (item: SlashCommandItem) => {
      if (!trigger) return;
      editorRef.current?.replaceRange(
        trigger.start,
        trigger.end,
        item.insert,
        item.cursorOffset ?? 0,
      );
      clearTrigger();
    },
    [trigger, clearTrigger],
  );

  const handleSelectWiki = useCallback(
    (title: string) => {
      if (!trigger) return;
      editorRef.current?.replaceRange(
        trigger.start,
        trigger.end,
        `[[${title}]]`,
      );
      clearTrigger();
    },
    [trigger, clearTrigger],
  );

  const handleTriggerChange = useCallback(
    (nextTrigger: ActiveTrigger | null, coords: CaretCoords | null) => {
      setTrigger(nextTrigger);
      setMenuCoords(coords);
      if (!nextTrigger) setMenuIndex(0);
    },
    [],
  );

  const handleMenuKeyDown = useCallback(
    (event: KeyboardEvent): boolean => {
      if (!trigger) return false;
      const itemsLength =
        trigger.type === "slash" ? slashItems.length : wikiItems.length;

      if (event.key === "Escape") {
        clearTrigger();
        return true;
      }
      if (itemsLength === 0) return false;
      if (event.key === "ArrowDown") {
        setMenuIndex((prev) => (prev + 1) % itemsLength);
        return true;
      }
      if (event.key === "ArrowUp") {
        setMenuIndex((prev) => (prev - 1 + itemsLength) % itemsLength);
        return true;
      }
      if (event.key === "Enter" || event.key === "Tab") {
        const safeIdx = Math.min(menuIndex, itemsLength - 1);
        if (trigger.type === "slash") handleSelectSlash(slashItems[safeIdx]);
        else handleSelectWiki(wikiItems[safeIdx].title);
        return true;
      }
      return false;
    },
    [
      trigger,
      slashItems,
      wikiItems,
      menuIndex,
      clearTrigger,
      handleSelectSlash,
      handleSelectWiki,
    ],
  );

  const handleOpenNoteByTitle = useCallback(
    (title: string) => {
      const target = notes.find(
        (n) =>
          (n.title || "Untitled Note").trim().toLowerCase() ===
          title.trim().toLowerCase(),
      );
      if (target) {
        setSelectedNoteId(target.id);
        setMobilePane("editor");
        clearTrigger();
      }
    },
    [notes, clearTrigger, setSelectedNoteId],
  );

  const handleJumpToHeading = useCallback((heading: MarkdownHeading) => {
    editorRef.current?.jumpToLine(heading.line);
  }, []);

  const wordCount = activeNote
    ? activeNote.content.trim().split(/\s+/).filter(Boolean).length
    : 0;

  return (
    <div className="flex min-h-[calc(100vh-7.5rem)] w-full overflow-hidden rounded-lg border border-border bg-card">
      <NotesExplorerPane
        totalCount={notes.length}
        searchQuery={searchQuery}
        fileTree={fileTree}
        activeNoteId={activeNote?.id ?? null}
        activeNoteFolder={activeNote?.folder ?? null}
        hiddenOnMobile={mobilePane === "editor"}
        collapsedFolders={collapsedFolders}
        onSearchChange={setSearchQuery}
        onSelectNote={(noteId) => {
          setSelectedNoteId(noteId);
          setMobilePane("editor");
          clearTrigger();
        }}
        onCreateNote={handleCreateNote}
        onCreateFolder={handleCreateFolder}
        onToggleFolder={toggleFolder}
        onRenameFolder={handleRenameFolder}
        onRemoveFolder={handleRemoveFolder}
        onMoveNoteToFolder={handleMoveNoteToFolder}
      />

      <section
        className={cn(
          "min-w-0 flex-1 flex-col lg:flex",
          mobilePane === "list" ? "hidden" : "flex",
        )}
      >
        {!activeNote ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
            <p className="text-sm text-muted-foreground">
              Select a file from the explorer or create a new note.
            </p>
            <Button
              type="button"
              size="sm"
              onClick={() => handleCreateNote(null)}
            >
              <FilePlus className="h-4 w-4" />
              Create First Note
            </Button>
          </div>
        ) : (
          <div className="flex flex-1 flex-col">
            <div className="flex h-10 items-center justify-between gap-2 border-b border-border px-2.5 sm:px-4">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label="Back to file explorer"
                onClick={() => setMobilePane("list")}
                className="h-7 shrink-0 px-1.5 lg:hidden"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="text-xs">Files</span>
              </Button>

              <Input
                value={activeNote.title}
                onChange={(e) =>
                  onUpdateNote(activeNote.id, { title: e.target.value })
                }
                placeholder="Note title..."
                aria-label="Note title"
                className="h-8 min-w-0 flex-1 border-transparent bg-transparent px-1 text-sm font-semibold shadow-none focus-visible:border-input sm:text-[15px]"
              />

              <div className="flex items-center gap-1">
                {allFolderPaths.length > 0 ? (
                  <label
                    className="hidden items-center gap-1 rounded-sm border border-border/70 bg-muted/30 px-1.5 py-0.5 text-[11px] text-muted-foreground sm:flex"
                    title="Move note to folder"
                  >
                    <Folder className="h-3 w-3 shrink-0" />
                    <select
                      aria-label="Note folder"
                      value={normalizeFolderPath(activeNote.folder) ?? ""}
                      onChange={(e) =>
                        handleMoveNoteToFolder(
                          activeNote.id,
                          e.target.value || null,
                        )
                      }
                      className="max-w-[120px] cursor-pointer bg-transparent text-[11px] text-foreground focus:outline-none"
                    >
                      <option value="">Root</option>
                      {allFolderPaths.map((path) => (
                        <option key={path} value={path}>
                          {path}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : null}

                <ShareDialog
                  resourceType="note"
                  resourceId={activeNote.id}
                  resourceTitle={activeNote.title || "Untitled Note"}
                />
                <Button
                  type="button"
                  variant={tocOpen ? "secondary" : "ghost"}
                  size="sm"
                  title={`Toggle Table of Contents (${headings.length})`}
                  aria-label="Toggle Table of Contents"
                  aria-pressed={tocOpen}
                  onClick={() => setTocOpen((prev) => !prev)}
                  className="h-7 gap-1 px-2 text-xs"
                >
                  <ListTree className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">TOC</span>
                  {headings.length > 0 ? (
                    <span className="tabular-nums text-[10px] opacity-70">
                      {headings.length}
                    </span>
                  ) : null}
                </Button>
                <Button
                  type="button"
                  variant={spellCheck ? "secondary" : "ghost"}
                  size="icon"
                  title={spellCheck ? "Disable spell check" : "Enable spell check"}
                  aria-label="Toggle spell check"
                  aria-pressed={spellCheck}
                  onClick={() => setSpellCheck((prev) => !prev)}
                  className="h-7 w-7"
                >
                  <SpellCheck className="h-3.5 w-3.5" />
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
                  className="h-7 w-7"
                >
                  <Trash2 className="h-3.5 w-3.5 text-destructive" />
                </Button>
              </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col md:flex-row">
              {tocOpen ? (
                <NotesTocPanel
                  headings={headings}
                  onJumpToHeading={handleJumpToHeading}
                />
              ) : null}

              <div className="relative flex min-h-[440px] min-w-0 flex-1 flex-col px-3 py-2 sm:px-5 sm:py-3">
                <MarkdownLiveEditor
                  key={activeNote.id}
                  ref={editorRef}
                  value={activeNote.content}
                  spellCheck={spellCheck}
                  onChange={(nextContent) =>
                    onUpdateNote(activeNote.id, { content: nextContent })
                  }
                  onTriggerChange={handleTriggerChange}
                  onMenuKeyDown={handleMenuKeyDown}
                  onOpenNoteTitle={handleOpenNoteByTitle}
                />
                {trigger ? (
                  <NotesSlashMenu
                    mode={trigger.type}
                    slashItems={slashItems}
                    wikiItems={wikiItems}
                    selectedIndex={menuIndex}
                    position={menuCoords}
                    onSelectSlash={handleSelectSlash}
                    onSelectWiki={handleSelectWiki}
                    onHoverIndex={setMenuIndex}
                  />
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-3 py-1.5 text-[11px] text-muted-foreground sm:px-4">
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
