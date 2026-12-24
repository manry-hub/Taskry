"use client";

import {
  AlertCircle,
  Bold,
  CheckSquare,
  ChevronRightSquare,
  Code,
  Code2,
  Columns2,
  Eye,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  ListTree,
  Minus,
  PenLine,
  Quote,
  SpellCheck,
  Strikethrough,
  Table2,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type NotesViewMode = "write" | "split" | "preview";

interface NotesToolbarProps {
  viewMode: NotesViewMode;
  spellCheck: boolean;
  tocOpen: boolean;
  headingCount: number;
  onViewModeChange: (mode: NotesViewMode) => void;
  onToggleSpellCheck: () => void;
  onToggleToc: () => void;
  onWrapSelection: (prefix: string, suffix?: string, placeholder?: string) => void;
  onToggleLinePrefix: (prefix: string) => void;
  onInsertBlock: (template: string, cursorOffset?: number) => void;
}

const MODE_OPTIONS: Array<{
  id: NotesViewMode;
  label: string;
  Icon: typeof PenLine;
}> = [
  { id: "write", label: "Write", Icon: PenLine },
  { id: "split", label: "Split", Icon: Columns2 },
  { id: "preview", label: "Preview", Icon: Eye },
];

/** Formatting toolbar, view mode switcher, TOC toggle, and spellcheck toggle for NotesView. */
export function NotesToolbar({
  viewMode,
  spellCheck,
  tocOpen,
  headingCount,
  onViewModeChange,
  onToggleSpellCheck,
  onToggleToc,
  onWrapSelection,
  onToggleLinePrefix,
  onInsertBlock,
}: NotesToolbarProps) {
  const showFormatButtons = viewMode !== "preview";
  const keepFocus = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
  };

  const iconBtnClass =
    "flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className="flex flex-col gap-1.5 rounded-md border border-border bg-muted/30 px-2 py-1.5 md:flex-row md:items-center md:justify-between md:gap-2">
      <div className="flex min-w-0 flex-nowrap items-center gap-0.5 overflow-x-auto pb-0.5 md:flex-wrap md:overflow-x-visible md:pb-0">
        {showFormatButtons ? (
          <>
            <button
              type="button"
              title="Heading 1"
              aria-label="Insert Heading 1"
              onMouseDown={keepFocus}
              onClick={() => onToggleLinePrefix("# ")}
              className={iconBtnClass}
            >
              <Heading1 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Heading 2"
              aria-label="Insert Heading 2"
              onMouseDown={keepFocus}
              onClick={() => onToggleLinePrefix("## ")}
              className={iconBtnClass}
            >
              <Heading2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Heading 3"
              aria-label="Insert Heading 3"
              onMouseDown={keepFocus}
              onClick={() => onToggleLinePrefix("### ")}
              className={iconBtnClass}
            >
              <Heading3 className="h-3.5 w-3.5" />
            </button>
            <span className="mx-1 h-4 w-px bg-border" />
            <button
              type="button"
              title="Bold"
              aria-label="Bold"
              onMouseDown={keepFocus}
              onClick={() => onWrapSelection("**", "**", "bold text")}
              className={iconBtnClass}
            >
              <Bold className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Italic"
              aria-label="Italic"
              onMouseDown={keepFocus}
              onClick={() => onWrapSelection("*", "*", "italic text")}
              className={iconBtnClass}
            >
              <Italic className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Strikethrough"
              aria-label="Strikethrough"
              onMouseDown={keepFocus}
              onClick={() => onWrapSelection("~~", "~~", "text")}
              className={iconBtnClass}
            >
              <Strikethrough className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Inline code"
              aria-label="Inline code"
              onMouseDown={keepFocus}
              onClick={() => onWrapSelection("`", "`", "code")}
              className={iconBtnClass}
            >
              <Code className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Link"
              aria-label="Insert link"
              onMouseDown={keepFocus}
              onClick={() => onWrapSelection("[", "](https://)", "link text")}
              className={iconBtnClass}
            >
              <Link2 className="h-3.5 w-3.5" />
            </button>
            <span className="mx-1 h-4 w-px bg-border" />
            <button
              type="button"
              title="Bullet list"
              aria-label="Bullet list"
              onMouseDown={keepFocus}
              onClick={() => onToggleLinePrefix("- ")}
              className={iconBtnClass}
            >
              <List className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Numbered list"
              aria-label="Numbered list"
              onMouseDown={keepFocus}
              onClick={() => onToggleLinePrefix("1. ")}
              className={iconBtnClass}
            >
              <ListOrdered className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Task list"
              aria-label="Task list"
              onMouseDown={keepFocus}
              onClick={() => onToggleLinePrefix("- [ ] ")}
              className={iconBtnClass}
            >
              <CheckSquare className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Quote"
              aria-label="Quote"
              onMouseDown={keepFocus}
              onClick={() => onToggleLinePrefix("> ")}
              className={iconBtnClass}
            >
              <Quote className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="GitHub Callout"
              aria-label="Insert callout"
              onMouseDown={keepFocus}
              onClick={() => onInsertBlock("> [!NOTE]\n> ")}
              className={iconBtnClass}
            >
              <AlertCircle className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Code block"
              aria-label="Insert code block"
              onMouseDown={keepFocus}
              onClick={() => onInsertBlock("```\n\n```", -4)}
              className={iconBtnClass}
            >
              <Code2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Table"
              aria-label="Insert table"
              onMouseDown={keepFocus}
              onClick={() =>
                onInsertBlock(
                  "| Column 1 | Column 2 |\n| --- | --- |\n| Value 1 | Value 2 |",
                )
              }
              className={iconBtnClass}
            >
              <Table2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Toggle block"
              aria-label="Insert toggle block"
              onMouseDown={keepFocus}
              onClick={() =>
                onInsertBlock(
                  "<details>\n<summary>Toggle title</summary>\n\nDetails here...\n\n</details>",
                )
              }
              className={iconBtnClass}
            >
              <ChevronRightSquare className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Divider"
              aria-label="Insert divider"
              onMouseDown={keepFocus}
              onClick={() => onInsertBlock("---\n")}
              className={iconBtnClass}
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
          </>
        ) : (
          <span className="px-1.5 text-xs text-muted-foreground">
            Preview mode · Press Ctrl/Cmd+Shift+M to switch view
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          title={`Toggle Table of Contents (${headingCount})`}
          aria-label="Toggle Table of Contents"
          aria-pressed={tocOpen}
          onClick={onToggleToc}
          className={cn(
            "inline-flex h-7 items-center gap-1 rounded-md border px-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            tocOpen
              ? "border-primary/40 bg-accent text-foreground"
              : "border-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
          )}
        >
          <ListTree className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">TOC</span>
          {headingCount > 0 ? (
            <span className="tabular-nums text-[10px] opacity-70">
              {headingCount}
            </span>
          ) : null}
        </button>

        {showFormatButtons ? (
          <button
            type="button"
            title={spellCheck ? "Disable spell check" : "Enable spell check"}
            aria-label="Toggle spell check"
            aria-pressed={spellCheck}
            onClick={onToggleSpellCheck}
            className={cn(
              iconBtnClass,
              "border",
              spellCheck
                ? "border-primary/40 bg-accent text-foreground"
                : "border-transparent",
            )}
          >
            <SpellCheck className="h-3.5 w-3.5" />
          </button>
        ) : null}

        <div
          role="group"
          aria-label="Editor view mode"
          className="flex items-center rounded-md border border-border bg-background p-0.5"
        >
          {MODE_OPTIONS.map(({ id, label, Icon }) => {
            const active = viewMode === id;
            return (
              <button
                key={id}
                type="button"
                title={label}
                aria-label={`${label} view`}
                aria-pressed={active}
                onClick={() => onViewModeChange(id)}
                className={cn(
                  "inline-flex h-6 items-center gap-1 rounded px-2 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "bg-accent text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="h-3 w-3" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
