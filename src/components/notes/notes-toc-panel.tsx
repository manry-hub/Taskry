"use client";

import { cn } from "@/lib/utils";
import type { MarkdownHeading } from "@/lib/utils/markdown-helpers";

interface NotesTocPanelProps {
  headings: MarkdownHeading[];
  onJumpToHeading: (heading: MarkdownHeading) => void;
}

/** Heading outline panel pinned on the left of the Notes editor. */
export function NotesTocPanel({
  headings,
  onJumpToHeading,
}: NotesTocPanelProps) {
  return (
    <nav
      aria-label="Table of Contents"
      className="flex max-h-[520px] w-full shrink-0 flex-col gap-1 overflow-y-auto rounded-md border border-border bg-muted/20 p-2.5 md:w-52"
    >
      <div className="mb-1 px-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
        Table of Contents
      </div>
      {headings.length === 0 ? (
        <p className="px-1.5 py-2 text-xs text-muted-foreground">
          Add headings (<code>#</code>, <code>##</code>) to build an outline.
        </p>
      ) : (
        headings.map((heading) => (
          <button
            key={heading.id}
            type="button"
            onClick={() => onJumpToHeading(heading)}
            style={{ paddingLeft: `${0.4 + Math.max(0, heading.level - 1) * 0.65}rem` }}
            className={cn(
              "truncate rounded py-1 pr-2 text-left text-xs transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              heading.level === 1
                ? "font-semibold text-foreground"
                : "text-muted-foreground",
            )}
            title={heading.text}
          >
            {heading.text}
          </button>
        ))
      )}
    </nav>
  );
}
