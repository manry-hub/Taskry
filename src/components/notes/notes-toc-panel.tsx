"use client";

import { cn } from "@/lib/utils";
import type { MarkdownHeading } from "@/lib/utils/markdown-helpers";

interface NotesTocPanelProps {
  headings: MarkdownHeading[];
  onJumpToHeading: (heading: MarkdownHeading) => void;
}

/** Flush outline panel displaying Markdown headings for quick jump navigation. */
export function NotesTocPanel({
  headings,
  onJumpToHeading,
}: NotesTocPanelProps) {
  return (
    <nav
      aria-label="Table of Contents"
      className="taskry-thin-scroll flex max-h-48 w-full shrink-0 flex-col gap-0.5 overflow-y-auto border-b border-border bg-muted/10 px-2 py-2.5 md:max-h-none md:w-48 md:border-r md:border-b-0 lg:w-52"
    >
      <div className="mb-1 px-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        Outline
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
            style={{
              paddingLeft: `${0.375 + Math.max(0, heading.level - 1) * 0.65}rem`,
            }}
            className={cn(
              "truncate rounded-sm py-1 pr-2 text-left text-xs transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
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
