export interface MarkdownHeading {
  id: string;
  level: number;
  text: string;
  line: number;
}

export type CalloutType = "NOTE" | "TIP" | "IMPORTANT" | "WARNING" | "CAUTION";

export interface SlashCommandItem {
  id: string;
  label: string;
  description: string;
  keywords: string[];
  insert: string;
  cursorOffset?: number;
}

export interface ActiveTrigger {
  type: "slash" | "wiki";
  start: number;
  end: number;
  query: string;
}

export const SLASH_COMMANDS: SlashCommandItem[] = [
  {
    id: "h1",
    label: "Heading 1",
    description: "Large section heading",
    keywords: ["h1", "title", "heading"],
    insert: "# ",
  },
  {
    id: "h2",
    label: "Heading 2",
    description: "Medium section heading",
    keywords: ["h2", "subtitle", "heading"],
    insert: "## ",
  },
  {
    id: "h3",
    label: "Heading 3",
    description: "Small section heading",
    keywords: ["h3", "heading"],
    insert: "### ",
  },
  {
    id: "bullet",
    label: "Bullet list",
    description: "Simple unordered list",
    keywords: ["ul", "list", "bullet"],
    insert: "- ",
  },
  {
    id: "numbered",
    label: "Numbered list",
    description: "Ordered numeric list",
    keywords: ["ol", "list", "number"],
    insert: "1. ",
  },
  {
    id: "todo",
    label: "Task list",
    description: "Checklist item",
    keywords: ["todo", "check", "checkbox", "task"],
    insert: "- [ ] ",
  },
  {
    id: "code",
    label: "Code block",
    description: "Fenced code snippet",
    keywords: ["code", "fence", "snippet"],
    insert: "```\n\n```",
    cursorOffset: -4,
  },
  {
    id: "table",
    label: "Table",
    description: "2-column Markdown table",
    keywords: ["table", "grid", "columns"],
    insert: "| Column 1 | Column 2 |\n| --- | --- |\n| Value 1 | Value 2 |",
  },
  {
    id: "callout-note",
    label: "Callout: Note",
    description: "Informational GitHub alert",
    keywords: ["callout", "alert", "note", "info"],
    insert: "> [!NOTE]\n> ",
  },
  {
    id: "callout-tip",
    label: "Callout: Tip",
    description: "Helpful tip alert",
    keywords: ["callout", "alert", "tip", "hint"],
    insert: "> [!TIP]\n> ",
  },
  {
    id: "callout-important",
    label: "Callout: Important",
    description: "Key requirement alert",
    keywords: ["callout", "alert", "important"],
    insert: "> [!IMPORTANT]\n> ",
  },
  {
    id: "callout-warning",
    label: "Callout: Warning",
    description: "Potential issue alert",
    keywords: ["callout", "alert", "warning", "warn"],
    insert: "> [!WARNING]\n> ",
  },
  {
    id: "callout-caution",
    label: "Callout: Caution",
    description: "High-risk warning alert",
    keywords: ["callout", "alert", "caution", "danger"],
    insert: "> [!CAUTION]\n> ",
  },
  {
    id: "toggle-text",
    label: "Toggle block",
    description: "Collapsible <details> section",
    keywords: ["toggle", "collapse", "details", "summary"],
    insert: "<details>\n<summary>Toggle title</summary>\n\nDetails here...\n\n</details>",
  },
  {
    id: "toggle-h2",
    label: "Toggle heading (H2)",
    description: "Collapsible heading section",
    keywords: ["toggle", "h2", "collapse", "details"],
    insert: "<details>\n<summary>## Section title</summary>\n\nContent here...\n\n</details>",
  },
  {
    id: "divider",
    label: "Divider",
    description: "Horizontal rule",
    keywords: ["hr", "rule", "divider", "line"],
    insert: "---\n",
  },
];

/** Converts heading text into a stable URL-safe anchor ID. */
export function slugifyHeading(text: string): string {
  const base = text
    .toLowerCase()
    .trim()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
  return base || "section";
}

/** Extracts ATX headings (# .. ######) outside fenced code blocks for Table of Contents. */
export function extractHeadings(markdown: string): MarkdownHeading[] {
  const lines = markdown.split(/\r?\n/);
  const headings: MarkdownHeading[] = [];
  const counts = new Map<string, number>();
  let inFence = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^\s*(`{3,}|~{3,})/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = /^(#{1,6})\s+(.+?)\s*#*$/.exec(line);
    if (!match) continue;

    const level = match[1].length;
    const text = match[2].trim();
    const baseSlug = slugifyHeading(text);
    const seen = counts.get(baseSlug) ?? 0;
    counts.set(baseSlug, seen + 1);
    const id = seen === 0 ? baseSlug : `${baseSlug}-${seen}`;

    headings.push({ id, level, text, line: i });
  }

  return headings;
}

/**
 * Detects whether the caret is inside an active `/` slash command (on an empty
 * line or start of line) or `[[` wiki link query.
 */
export function detectActiveTrigger(
  text: string,
  cursorPos: number,
): ActiveTrigger | null {
  const before = text.slice(0, cursorPos);

  const wikiIdx = before.lastIndexOf("[[");
  if (wikiIdx !== -1) {
    const afterWiki = before.slice(wikiIdx + 2);
    if (!afterWiki.includes("]]") && !afterWiki.includes("\n")) {
      return {
        type: "wiki",
        start: wikiIdx,
        end: cursorPos,
        query: afterWiki,
      };
    }
  }

  const lineStart = before.lastIndexOf("\n") + 1;
  const currentLineBeforeCursor = before.slice(lineStart);
  const slashMatch = /^(\s*)\/([a-z0-9-]*)$/i.exec(currentLineBeforeCursor);
  if (slashMatch) {
    return {
      type: "slash",
      start: lineStart + slashMatch[1].length,
      end: cursorPos,
      query: slashMatch[2],
    };
  }

  return null;
}

/** Filters slash commands matching query against label, id, or keywords. */
export function filterSlashCommands(query: string): SlashCommandItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return SLASH_COMMANDS;
  return SLASH_COMMANDS.filter(
    (item) =>
      item.id.toLowerCase().includes(q) ||
      item.label.toLowerCase().includes(q) ||
      item.keywords.some((kw) => kw.includes(q)),
  );
}

/** Indents or unindents the lines covered by [selectionStart, selectionEnd]. */
export function indentLines(
  text: string,
  selectionStart: number,
  selectionEnd: number,
  outdent: boolean,
): { value: string; selectionStart: number; selectionEnd: number } {
  const lineStart = text.lastIndexOf("\n", Math.max(0, selectionStart - 1)) + 1;
  const nextNewline = text.indexOf("\n", selectionEnd);
  const blockEnd = nextNewline === -1 ? text.length : nextNewline;
  const block = text.slice(lineStart, blockEnd);
  const lines = block.split("\n");

  let startDelta = 0;
  let totalDelta = 0;

  const updated = lines.map((line, index) => {
    if (!outdent) {
      if (index === 0) startDelta = 2;
      totalDelta += 2;
      return `  ${line}`;
    }
    if (line.startsWith("  ")) {
      if (index === 0) startDelta = -2;
      totalDelta -= 2;
      return line.slice(2);
    }
    if (line.startsWith("\t") || line.startsWith(" ")) {
      if (index === 0) startDelta = -1;
      totalDelta -= 1;
      return line.slice(1);
    }
    return line;
  });

  const value = text.slice(0, lineStart) + updated.join("\n") + text.slice(blockEnd);
  return {
    value,
    selectionStart: Math.max(lineStart, selectionStart + startDelta),
    selectionEnd: Math.max(lineStart, selectionEnd + totalDelta),
  };
}

/** Extracts callout marker type from raw leading text of a blockquote. */
export function parseCalloutMarker(
  rawText: string,
): { type: CalloutType; rest: string } | null {
  const match = /^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:[ \t]*\r?\n)?/i.exec(
    rawText,
  );
  if (!match) return null;
  return {
    type: match[1].toUpperCase() as CalloutType,
    rest: rawText.slice(match[0].length),
  };
}

/** Converts `[[Note Title]]` wiki links outside code fences into special markdown links. */
export function transformWikiLinks(markdown: string): string {
  const lines = markdown.split(/\r?\n/);
  let inFence = false;
  return lines
    .map((line) => {
      if (/^\s*(`{3,}|~{3,})/.test(line)) {
        inFence = !inFence;
        return line;
      }
      if (inFence) return line;
      return line.replace(/\[\[([^\]\n]+)\]\]/g, (_m, title: string) => {
        const trimmed = title.trim();
        return `[${trimmed}](#taskry-note:${encodeURIComponent(trimmed)})`;
      });
    })
    .join("\n");
}

export interface ToggleSegment {
  type: "markdown" | "details";
  content: string;
  summary?: string;
}

/** Splits Markdown into normal chunks and top-level `<details><summary>…</summary>…</details>` blocks. */
export function splitToggleBlocks(markdown: string): ToggleSegment[] {
  const regex = /<details>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi;
  const segments: ToggleSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(markdown)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: "markdown",
        content: markdown.slice(lastIndex, match.index),
      });
    }
    segments.push({
      type: "details",
      summary: match[1].trim(),
      content: match[2].trim(),
    });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < markdown.length) {
    segments.push({
      type: "markdown",
      content: markdown.slice(lastIndex),
    });
  }

  return segments.length > 0 ? segments : [{ type: "markdown", content: markdown }];
}

export interface TextEditResult {
  value: string;
  selectionStart: number;
  selectionEnd: number;
}

/** Toggles an inline Markdown wrapper (e.g. **bold**, *italic*, ~~strike~~, `code`). */
export function toggleInlineWrap(
  text: string,
  selectionStart: number,
  selectionEnd: number,
  prefix: string,
  suffix: string = prefix,
  placeholder = "text",
): TextEditResult {
  const before = text.slice(0, selectionStart);
  const selected = text.slice(selectionStart, selectionEnd);
  const after = text.slice(selectionEnd);

  // Case 1: surrounding text already has prefix/suffix -> unwrap
  if (before.endsWith(prefix) && after.startsWith(suffix)) {
    const nextValue =
      before.slice(0, before.length - prefix.length) +
      selected +
      after.slice(suffix.length);
    const nextStart = selectionStart - prefix.length;
    return {
      value: nextValue,
      selectionStart: nextStart,
      selectionEnd: nextStart + selected.length,
    };
  }

  // Case 2: selected text itself includes prefix/suffix -> unwrap
  if (
    selected.length >= prefix.length + suffix.length &&
    selected.startsWith(prefix) &&
    selected.endsWith(suffix)
  ) {
    const inner = selected.slice(prefix.length, selected.length - suffix.length);
    return {
      value: before + inner + after,
      selectionStart,
      selectionEnd: selectionStart + inner.length,
    };
  }

  // Case 3: wrap selection (or placeholder)
  const content = selected || placeholder;
  const nextValue = before + prefix + content + suffix + after;
  const nextStart = selectionStart + prefix.length;
  return {
    value: nextValue,
    selectionStart: nextStart,
    selectionEnd: nextStart + content.length,
  };
}

/** Toggles or replaces a line prefix (headings, lists, task checkboxes, blockquotes) across selected lines. */
export function toggleLinePrefix(
  text: string,
  selectionStart: number,
  selectionEnd: number,
  prefix: string,
): TextEditResult {
  const lineStart = text.lastIndexOf("\n", Math.max(0, selectionStart - 1)) + 1;
  const nextNewline = text.indexOf("\n", selectionEnd);
  const blockEnd = nextNewline === -1 ? text.length : nextNewline;
  const lines = text.slice(lineStart, blockEnd).split("\n");
  const isHeading = /^#{1,6}\s$/.test(prefix);
  const isOrdered = prefix === "1. ";

  let nextLines: string[];
  if (isHeading) {
    const allExact = lines.every((l) => l.startsWith(prefix));
    nextLines = lines.map((line) => {
      if (allExact) return line.slice(prefix.length);
      return prefix + line.replace(/^#{1,6}\s+/, "");
    });
  } else if (isOrdered) {
    const allOrdered = lines.every((l) => /^\d+\.\s/.test(l));
    nextLines = lines.map((line, i) =>
      allOrdered ? line.replace(/^\d+\.\s/, "") : `${i + 1}. ${line}`,
    );
  } else {
    const allPrefixed = lines.every((l) => l.startsWith(prefix));
    nextLines = lines.map((line) =>
      allPrefixed ? line.slice(prefix.length) : prefix + line,
    );
  }

  const nextBlock = nextLines.join("\n");
  const value = text.slice(0, lineStart) + nextBlock + text.slice(blockEnd);

  if (selectionStart === selectionEnd) {
    const delta = nextBlock.length - (blockEnd - lineStart);
    const caret = Math.max(lineStart, selectionStart + delta);
    return { value, selectionStart: caret, selectionEnd: caret };
  }

  return {
    value,
    selectionStart: lineStart,
    selectionEnd: lineStart + nextBlock.length,
  };
}

/** Inserts a block-level Markdown snippet on its own line with optional caret offset from end. */
export function insertBlockTemplate(
  text: string,
  selectionStart: number,
  selectionEnd: number,
  template: string,
  cursorOffset = 0,
): TextEditResult {
  const before = text.slice(0, selectionStart);
  const after = text.slice(selectionEnd);
  const prefixNl = before.length > 0 && !before.endsWith("\n") ? "\n" : "";
  const suffixNl =
    after.length > 0 && !template.endsWith("\n") && !after.startsWith("\n")
      ? "\n"
      : "";
  const insertion = prefixNl + template + suffixNl;
  const caret = before.length + prefixNl.length + template.length + cursorOffset;
  return {
    value: before + insertion + after,
    selectionStart: caret,
    selectionEnd: caret,
  };
}
