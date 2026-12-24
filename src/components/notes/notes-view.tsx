"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FilePlus,
  FileText,
  Folder,
  FolderOpen,
  FolderPlus,
  ListTree,
  Pencil,
  Search,
  SpellCheck,
  Trash2,
} from "lucide-react";
import {
  MarkdownLiveEditor,
  type CaretCoords,
  type MarkdownLiveEditorHandle,
} from "@/components/notes/markdown-live-editor";
import { NotesSlashMenu } from "@/components/notes/notes-slash-menu";
import { NotesTocPanel } from "@/components/notes/notes-toc-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  buildNoteFileTree,
  collectFolderPaths,
  isInFolderTree,
  normalizeFolderPath,
  renameFolderPath,
  type NoteFolderNode,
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
 * Obsidian-style Markdown Notes workspace with a docked hierarchical File Explorer pane
 * (folders, nested folders, drag-and-drop), unified Live Preview editor, slash command menu,
 * clickable wiki links, callouts, toggles, tables, and Outline (TOC).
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

  // Foldering state
  const [extraFolders, setExtraFolders] = useState<string[]>([]);
  const [collapsedFolders, setCollapsedFolders] = useState<Set<string>>(
    () => new Set(),
  );
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [renamingFolder, setRenamingFolder] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [draggedNoteId, setDraggedNoteId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);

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
      buildNoteFileTree(
        filteredNotes,
        searchQuery.trim() ? [] : extraFolders,
      ),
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
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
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
    if (normFolder) {
      expandFolder(normFolder);
    }
    setSelectedNoteId(newId);
    setMobilePane("editor");
    clearTrigger();
  };

  const handleConfirmCreateFolder = () => {
    const norm = normalizeFolderPath(newFolderName);
    if (norm) {
      setExtraFolders((prev) => (prev.includes(norm) ? prev : [...prev, norm]));
      expandFolder(norm);
    }
    setNewFolderName("");
    setCreatingFolder(false);
  };

  const handleConfirmRenameFolder = (oldPath: string) => {
    const nextPath = normalizeFolderPath(renameDraft);
    if (nextPath && nextPath !== oldPath) {
      for (const note of notes) {
        if (isInFolderTree(note.folder, oldPath)) {
          const updated = renameFolderPath(note.folder, oldPath, nextPath);
          onUpdateNote(note.id, { folder: updated });
        }
      }
      setExtraFolders((prev) =>
        prev.map((f) => renameFolderPath(f, oldPath, nextPath) ?? f),
      );
      expandFolder(nextPath);
    }
    setRenamingFolder(null);
    setRenameDraft("");
  };

  const handleRemoveFolder = (folderPath: string) => {
    // Safely move contained notes back to root instead of deleting note content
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
    if (norm) {
      expandFolder(norm);
    }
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
      if (!nextTrigger) {
        setMenuIndex(0);
      }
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
        if (trigger.type === "slash") {
          handleSelectSlash(slashItems[safeIdx]);
        } else {
          handleSelectWiki(wikiItems[safeIdx].title);
        }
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

  const isSearching = Boolean(searchQuery.trim());

  const renderNoteRow = (note: Note, depth: number) => {
    const isSelected = activeNote?.id === note.id;
    return (
      <button
        key={note.id}
        type="button"
        draggable
        onDragStart={(e) => {
          setDraggedNoteId(note.id);
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", note.id);
        }}
        onDragEnd={() => {
          setDraggedNoteId(null);
          setDropTarget(null);
        }}
        onClick={() => {
          setSelectedNoteId(note.id);
          setMobilePane("editor");
          clearTrigger();
        }}
        title={note.title || "Untitled Note"}
        aria-current={isSelected ? "page" : undefined}
        style={{ paddingLeft: `${0.5 + depth * 0.75}rem` }}
        className={cn(
          "group flex w-full cursor-pointer items-center gap-1.5 rounded-sm py-1 pr-2 text-left text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
          isSelected
            ? "bg-accent font-medium text-accent-foreground"
            : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
          draggedNoteId === note.id && "opacity-50",
        )}
      >
        <FileText
          className={cn(
            "h-3.5 w-3.5 shrink-0 transition-colors",
            isSelected
              ? "text-foreground"
              : "text-muted-foreground/65 group-hover:text-muted-foreground",
          )}
        />
        <span className="min-w-0 flex-1 truncate">
          {note.title || "Untitled Note"}
        </span>
      </button>
    );
  };

  const renderFolderNode = (node: NoteFolderNode, depth: number) => {
    const isExpanded = isSearching || !collapsedFolders.has(node.path);
    const isDropOver = dropTarget === node.path;
    const isRenaming = renamingFolder === node.path;

    return (
      <div key={node.path}>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (dropTarget !== node.path) setDropTarget(node.path);
          }}
          onDragLeave={() => {
            if (dropTarget === node.path) setDropTarget(null);
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            const noteId =
              draggedNoteId || e.dataTransfer.getData("text/plain");
            if (noteId) {
              handleMoveNoteToFolder(noteId, node.path);
            }
            setDraggedNoteId(null);
            setDropTarget(null);
          }}
          style={{ paddingLeft: `${0.35 + depth * 0.75}rem` }}
          className={cn(
            "group flex w-full items-center gap-1 rounded-sm py-1 pr-1 text-[13px] transition-colors",
            isDropOver
              ? "bg-primary/15 text-foreground ring-1 ring-primary/40"
              : "text-foreground/90 hover:bg-accent/50",
          )}
        >
          <button
            type="button"
            onClick={() => toggleFolder(node.path)}
            className="flex min-w-0 flex-1 items-center gap-1 text-left focus-visible:outline-none"
            aria-expanded={isExpanded}
          >
            {isExpanded ? (
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            )}
            {isExpanded ? (
              <FolderOpen className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            ) : (
              <Folder className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            )}
            {isRenaming ? (
              <Input
                autoFocus
                value={renameDraft}
                onChange={(e) => setRenameDraft(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === "Enter") handleConfirmRenameFolder(node.path);
                  if (e.key === "Escape") {
                    setRenamingFolder(null);
                    setRenameDraft("");
                  }
                }}
                onBlur={() => handleConfirmRenameFolder(node.path)}
                aria-label="Rename folder"
                className="h-5 rounded-sm px-1 text-xs"
              />
            ) : (
              <span className="truncate font-medium">{node.name}</span>
            )}
          </button>

          {!isRenaming ? (
            <div className="flex shrink-0 items-center opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
              <button
                type="button"
                title={`New note in ${node.name}`}
                aria-label={`New note in ${node.name}`}
                onClick={() => handleCreateNote(node.path)}
                className="rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <FilePlus className="h-3 w-3" />
              </button>
              <button
                type="button"
                title={`Rename ${node.name}`}
                aria-label={`Rename ${node.name}`}
                onClick={() => {
                  setRenamingFolder(node.path);
                  setRenameDraft(node.path);
                }}
                className="rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <Pencil className="h-3 w-3" />
              </button>
              <button
                type="button"
                title={`Remove folder ${node.name} (notes move to root)`}
                aria-label={`Remove folder ${node.name}`}
                onClick={() => handleRemoveFolder(node.path)}
                className="rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-destructive"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ) : null}
        </div>

        {isExpanded ? (
          <div className="space-y-0.5">
            {node.folders.map((child) => renderFolderNode(child, depth + 1))}
            {node.notes.map((note) => renderNoteRow(note, depth + 1))}
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <div className="flex min-h-[calc(100vh-7.5rem)] w-full overflow-hidden rounded-lg border border-border bg-card">
      {/* File Explorer Pane */}
      <aside
        aria-label="Notes File Explorer"
        className={cn(
          "w-full shrink-0 flex-col border-border bg-muted/15 lg:flex lg:w-[244px] lg:border-r",
          mobilePane === "editor" ? "hidden" : "flex",
        )}
      >
        <div className="flex h-10 items-center justify-between gap-2 border-b border-border px-2.5">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="truncate text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Explorer
            </span>
            <span className="tabular-nums text-[10px] text-muted-foreground/70">
              {notes.length}
            </span>
          </div>
          <div className="flex items-center gap-0.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="New Note"
              aria-label="New Note"
              onClick={() => handleCreateNote(activeNote?.folder ?? null)}
              className="h-6 w-6 text-muted-foreground hover:text-foreground"
            >
              <FilePlus className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="New Folder"
              aria-label="New Folder"
              onClick={() => {
                setCreatingFolder(true);
                setNewFolderName("");
              }}
              className="h-6 w-6 text-muted-foreground hover:text-foreground"
            >
              <FolderPlus className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div className="px-2 py-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2 left-2 h-3.5 w-3.5 text-muted-foreground/70" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter files..."
              aria-label="Search notes"
              className="h-7 rounded-sm border-border/60 bg-background/60 pl-7 text-xs shadow-none focus-visible:border-ring"
            />
          </div>
        </div>

        {creatingFolder ? (
          <div className="flex items-center gap-1 px-2 pb-2">
            <Folder className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <Input
              autoFocus
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleConfirmCreateFolder();
                if (e.key === "Escape") {
                  setCreatingFolder(false);
                  setNewFolderName("");
                }
              }}
              onBlur={handleConfirmCreateFolder}
              placeholder="Folder/Subfolder..."
              aria-label="New folder name"
              className="h-6 rounded-sm px-1.5 text-xs"
            />
          </div>
        ) : null}

        <nav
          aria-label="Notes files"
          onDragOver={(e) => {
            e.preventDefault();
            if (dropTarget !== "__root__") setDropTarget("__root__");
          }}
          onDragLeave={(e) => {
            if (e.currentTarget === e.target) setDropTarget(null);
          }}
          onDrop={(e) => {
            e.preventDefault();
            const noteId =
              draggedNoteId || e.dataTransfer.getData("text/plain");
            if (noteId) {
              handleMoveNoteToFolder(noteId, null);
            }
            setDraggedNoteId(null);
            setDropTarget(null);
          }}
          className={cn(
            "taskry-thin-scroll flex-1 space-y-0.5 overflow-y-auto px-1.5 pb-3",
            dropTarget === "__root__" && "bg-primary/5",
          )}
        >
          {fileTree.folders.length === 0 && fileTree.notes.length === 0 ? (
            <p className="px-2 py-6 text-center text-xs text-muted-foreground">
              {notes.length === 0 ? "No notes yet." : "No matching files."}
            </p>
          ) : (
            <>
              {fileTree.folders.map((folder) => renderFolderNode(folder, 0))}
              {fileTree.notes.map((note) => renderNoteRow(note, 0))}
            </>
          )}
        </nav>
      </aside>

      {/* Unified Obsidian-style Live Preview Editor Pane */}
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
