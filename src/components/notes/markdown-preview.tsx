"use client";

import { Children, isValidElement, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AlertTriangle,
  Info,
  Lightbulb,
  MessageSquareWarning,
  ShieldAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  parseCalloutMarker,
  slugifyHeading,
  splitToggleBlocks,
  transformWikiLinks,
  type CalloutType,
} from "@/lib/utils/markdown-helpers";

const CALLOUT_META: Record<
  CalloutType,
  { label: string; Icon: typeof Info; className: string }
> = {
  NOTE: {
    label: "Note",
    Icon: Info,
    className: "taskry-callout-note",
  },
  TIP: {
    label: "Tip",
    Icon: Lightbulb,
    className: "taskry-callout-tip",
  },
  IMPORTANT: {
    label: "Important",
    Icon: MessageSquareWarning,
    className: "taskry-callout-important",
  },
  WARNING: {
    label: "Warning",
    Icon: AlertTriangle,
    className: "taskry-callout-warning",
  },
  CAUTION: {
    label: "Caution",
    Icon: ShieldAlert,
    className: "taskry-callout-caution",
  },
};

function getNodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(getNodeText).join("");
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return getNodeText(node.props.children);
  }
  return "";
}

function stripLeadingMarkerFromBlockquote(children: ReactNode): {
  type: CalloutType;
  body: ReactNode;
} | null {
  const arr = Children.toArray(children);
  if (arr.length === 0) return null;

  const first = arr[0];
  if (!isValidElement<{ children?: ReactNode }>(first) || first.type !== "p") {
    return null;
  }

  const pChildren = Children.toArray(first.props.children);
  if (pChildren.length === 0) return null;

  const firstText = pChildren[0];
  if (typeof firstText !== "string") return null;

  const parsed = parseCalloutMarker(firstText);
  if (!parsed) return null;

  const updatedFirstChildren = [
    ...(parsed.rest ? [parsed.rest] : []),
    ...pChildren.slice(1),
  ];

  const remaining = arr.slice(1);
  const body =
    updatedFirstChildren.length > 0 ? (
      <>
        <p>{updatedFirstChildren}</p>
        {remaining}
      </>
    ) : (
      remaining
    );

  return { type: parsed.type, body };
}

interface MarkdownPreviewProps {
  content: string;
  onOpenNoteTitle?: (title: string) => void;
  className?: string;
}

function MarkdownChunk({
  content,
  headingCounts,
  onOpenNoteTitle,
}: {
  content: string;
  headingCounts: Map<string, number>;
  onOpenNoteTitle?: (title: string) => void;
}) {
  const makeHeadingId = (children: ReactNode) => {
    const base = slugifyHeading(getNodeText(children));
    const seen = headingCounts.get(base) ?? 0;
    headingCounts.set(base, seen + 1);
    return seen === 0 ? base : `${base}-${seen}`;
  };

  const processed = transformWikiLinks(content);

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({ children }) => <h1 id={makeHeadingId(children)}>{children}</h1>,
        h2: ({ children }) => <h2 id={makeHeadingId(children)}>{children}</h2>,
        h3: ({ children }) => <h3 id={makeHeadingId(children)}>{children}</h3>,
        h4: ({ children }) => <h4 id={makeHeadingId(children)}>{children}</h4>,
        h5: ({ children }) => <h5 id={makeHeadingId(children)}>{children}</h5>,
        h6: ({ children }) => <h6 id={makeHeadingId(children)}>{children}</h6>,
        blockquote: ({ children }) => {
          const callout = stripLeadingMarkerFromBlockquote(children);
          if (!callout) {
            return <blockquote>{children}</blockquote>;
          }
          const { label, Icon, className } = CALLOUT_META[callout.type];
          return (
            <div role="note" className={cn("taskry-callout", className)}>
              <div className="taskry-callout-title">
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{label}</span>
              </div>
              <div className="taskry-callout-body">{callout.body}</div>
            </div>
          );
        },
        a: ({ href, children }) => {
          if (href && href.startsWith("#taskry-note:")) {
            const targetTitle = decodeURIComponent(
              href.slice("#taskry-note:".length),
            );
            return (
              <button
                type="button"
                onClick={() => onOpenNoteTitle?.(targetTitle)}
                className="taskry-wikilink"
              >
                {children}
              </button>
            );
          }
          return (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          );
        },
      }}
    >
      {processed}
    </ReactMarkdown>
  );
}

/** Rich Markdown renderer supporting GitHub callouts, wiki links, toggles, and TOC anchors. */
export function MarkdownPreview({
  content,
  onOpenNoteTitle,
  className,
}: MarkdownPreviewProps) {
  if (!content.trim()) {
    return (
      <p className={cn("text-sm text-muted-foreground", className)}>
        Nothing to preview yet.
      </p>
    );
  }

  const segments = splitToggleBlocks(content);
  const headingCounts = new Map<string, number>();

  return (
    <div className={cn("taskry-markdown", className)}>
      {segments.map((segment, index) => {
        if (segment.type === "details") {
          const summaryText = (segment.summary ?? "Toggle").replace(/^#{1,6}\s+/, "");
          return (
            <details key={index} className="taskry-toggle">
              <summary>{summaryText}</summary>
              <div className="taskry-toggle-body">
                <MarkdownChunk
                  content={segment.content}
                  headingCounts={headingCounts}
                  onOpenNoteTitle={onOpenNoteTitle}
                />
              </div>
            </details>
          );
        }
        return (
          <MarkdownChunk
            key={index}
            content={segment.content}
            headingCounts={headingCounts}
            onOpenNoteTitle={onOpenNoteTitle}
          />
        );
      })}
    </div>
  );
}
