"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  FilePlus,
  FileText,
  Folder,
  FolderOpen,
  FolderPlus,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  normalizeFolderPath,
  type NoteFolderNode,
} from "@/lib/notes/folder-tree";
import { cn } from "@/lib/utils";
import type { Note } from "@/types/taskry";

interface NotesExplorerPaneProps {
  totalCount: number;
  searchQuery: string;
  fileTree: NoteFolderNode;
  activeNoteId: string | null;
  activeNoteFolder: string | null;
  hiddenOnMobile: boolean;
  collapsedFolders: Set<string>;
  onSearchChange: (query: string) => void;
  onSelectNote: (noteId: string) => void;
  onCreateNote: (folder: string | null) => void;
  onCreateFolder: (folderPath: string) => void;
  onToggleFolder: (folderPath: string) => void;
  onRenameFolder: (oldPath: string, newPath: string) => void;
  onRemoveFolder: (folderPath: string) => void;
  onMoveNoteToFolder: (noteId: string, folder: string | null) => void;
}

/** Hierarchical File Explorer sidebar for Notes with nested folders, search, and drag-and-drop. */
export function NotesExplorerPane({
  totalCount,
  searchQuery,
  fileTree,
  activeNoteId,
  activeNoteFolder,
  hiddenOnMobile,
  collapsedFolders,
  onSearchChange,
  onSelectNote,
  onCreateNote,
  onCreateFolder,
  onToggleFolder,
  onRenameFolder,
  onRemoveFolder,
  onMoveNoteToFolder,
}: NotesExplorerPaneProps) {
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [renamingFolder, setRenamingFolder] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [draggedNoteId, setDraggedNoteId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);

  const isSearching = Boolean(searchQuery.trim());

  const commitCreateFolder = () => {
    const norm = normalizeFolderPath(newFolderName);
    if (norm) onCreateFolder(norm);
    setNewFolderName("");
    setCreatingFolder(false);
  };

  const commitRenameFolder = (oldPath: string) => {
    const nextPath = normalizeFolderPath(renameDraft);
    if (nextPath && nextPath !== oldPath) {
      onRenameFolder(oldPath, nextPath);
    }
    setRenamingFolder(null);
    setRenameDraft("");
  };

  const renderNoteRow = (note: Note, depth: number) => {
    const isSelected = activeNoteId === note.id;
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
        onClick={() => onSelectNote(note.id)}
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
            if (noteId) onMoveNoteToFolder(noteId, node.path);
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
            onClick={() => onToggleFolder(node.path)}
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
                  if (e.key === "Enter") commitRenameFolder(node.path);
                  if (e.key === "Escape") {
                    setRenamingFolder(null);
                    setRenameDraft("");
                  }
                }}
                onBlur={() => commitRenameFolder(node.path)}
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
                onClick={() => onCreateNote(node.path)}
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
                onClick={() => onRemoveFolder(node.path)}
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
    <aside
      aria-label="Notes File Explorer"
      className={cn(
        "w-full shrink-0 flex-col border-border bg-muted/15 lg:flex lg:w-[244px] lg:border-r",
        hiddenOnMobile ? "hidden" : "flex",
      )}
    >
      <div className="flex h-10 items-center justify-between gap-2 border-b border-border px-2.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Explorer
          </span>
          <span className="tabular-nums text-[10px] text-muted-foreground/70">
            {totalCount}
          </span>
        </div>
        <div className="flex items-center gap-0.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="New Note"
            aria-label="New Note"
            onClick={() => onCreateNote(activeNoteFolder)}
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
            onChange={(e) => onSearchChange(e.target.value)}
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
              if (e.key === "Enter") commitCreateFolder();
              if (e.key === "Escape") {
                setCreatingFolder(false);
                setNewFolderName("");
              }
            }}
            onBlur={commitCreateFolder}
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
          const noteId = draggedNoteId || e.dataTransfer.getData("text/plain");
          if (noteId) onMoveNoteToFolder(noteId, null);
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
            {totalCount === 0 ? "No notes yet." : "No matching files."}
          </p>
        ) : (
          <>
            {fileTree.folders.map((folder) => renderFolderNode(folder, 0))}
            {fileTree.notes.map((note) => renderNoteRow(note, 0))}
          </>
        )}
      </nav>
    </aside>
  );
}
