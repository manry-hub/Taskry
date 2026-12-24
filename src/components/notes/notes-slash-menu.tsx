"use client";

import { FileText, Hash } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SlashCommandItem } from "@/lib/utils/markdown-helpers";

interface NotesSlashMenuProps {
  mode: "slash" | "wiki";
  slashItems: SlashCommandItem[];
  wikiItems: Array<{ id: string; title: string }>;
  selectedIndex: number;
  position?: { top: number; left: number } | null;
  onSelectSlash: (item: SlashCommandItem) => void;
  onSelectWiki: (title: string) => void;
  onHoverIndex: (index: number) => void;
}

/** Floating autocomplete menu for `/` slash commands and `[[` wiki links inside NotesView. */
export function NotesSlashMenu({
  mode,
  slashItems,
  wikiItems,
  selectedIndex,
  position,
  onSelectSlash,
  onSelectWiki,
  onHoverIndex,
}: NotesSlashMenuProps) {
  const isEmpty =
    mode === "slash" ? slashItems.length === 0 : wikiItems.length === 0;

  return (
    <div
      role="listbox"
      aria-label={mode === "slash" ? "Slash commands" : "Link to note"}
      style={
        position
          ? { top: `${position.top}px`, left: `${position.left}px` }
          : undefined
      }
      className={cn(
        "absolute z-30 max-h-60 w-64 overflow-y-auto rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg",
        !position && "bottom-3 left-3",
      )}
    >
      <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
        {mode === "slash" ? "Insert block" : "Link to note"}
      </div>
      {isEmpty ? (
        <p className="px-2 py-3 text-center text-xs text-muted-foreground">
          {mode === "slash" ? "No matching commands." : "No matching notes."}
        </p>
      ) : mode === "slash" ? (
        slashItems.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            role="option"
            aria-selected={idx === selectedIndex}
            onMouseEnter={() => onHoverIndex(idx)}
            onMouseDown={(e) => {
              e.preventDefault();
              onSelectSlash(item);
            }}
            className={cn(
              "flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left transition-colors",
              idx === selectedIndex
                ? "bg-accent text-accent-foreground"
                : "hover:bg-accent/60",
            )}
          >
            <Hash className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-medium">{item.label}</div>
              <div className="truncate text-[11px] text-muted-foreground">
                {item.description}
              </div>
            </div>
          </button>
        ))
      ) : (
        wikiItems.map((note, idx) => (
          <button
            key={note.id}
            type="button"
            role="option"
            aria-selected={idx === selectedIndex}
            onMouseEnter={() => onHoverIndex(idx)}
            onMouseDown={(e) => {
              e.preventDefault();
              onSelectWiki(note.title || "Untitled Note");
            }}
            className={cn(
              "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors",
              idx === selectedIndex
                ? "bg-accent text-accent-foreground"
                : "hover:bg-accent/60",
            )}
          >
            <FileText className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate font-medium">
              {note.title || "Untitled Note"}
            </span>
          </button>
        ))
      )}
    </div>
  );
}
