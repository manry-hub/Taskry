import type { SelectionRange } from "@codemirror/state";
import type { CalloutType } from "@/lib/utils/markdown-helpers";

export const CALLOUT_LABELS: Record<CalloutType, string> = {
  NOTE: "Note",
  TIP: "Tip",
  IMPORTANT: "Important",
  WARNING: "Warning",
  CAUTION: "Caution",
};

export const CALLOUT_CLASS: Record<CalloutType, string> = {
  NOTE: "cm-md-callout-note",
  TIP: "cm-md-callout-tip",
  IMPORTANT: "cm-md-callout-important",
  WARNING: "cm-md-callout-warning",
  CAUTION: "cm-md-callout-caution",
};

const SAFE_URL_RE = /^(https?:|mailto:|obsidian:)/i;
const TABLE_SEPARATOR_RE = /^\|?(?:\s*:?-{2,}:?\s*\|)+\s*(?::?-{2,}:?\s*)?\|?$/;

/** Matches a Markdown link with balanced parentheses inside the URL (e.g. `...(DDD)`). */
export const MARKDOWN_LINK_RE = /^\[([^\]]+)\]\(((?:[^\s()]+|\([^\s()]*\))+)\)$/;

/** Returns true if any selection range overlaps [from, to] (inclusive of endpoints). */
export function selectionOverlapsRange(
  ranges: ReadonlyArray<{ from: number; to: number }>,
  from: number,
  to: number,
): boolean {
  for (const r of ranges) {
    if (r.from <= to && r.to >= from) {
      return true;
    }
  }
  return false;
}

/** Returns true if any selection range touches the given line range [lineFrom, lineTo]. */
export function selectionOnLine(
  ranges: ReadonlyArray<SelectionRange>,
  lineFrom: number,
  lineTo: number,
): boolean {
  return selectionOverlapsRange(ranges, lineFrom, lineTo);
}

/** Parses a blockquote line that starts a GitHub-style callout, e.g. `> [!NOTE]`. */
export function parseCalloutHeaderLine(
  lineText: string,
): { type: CalloutType; markerStart: number; markerEnd: number; rest: string } | null {
  const match = /^(\s*>\s*)\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](.*)$/i.exec(
    lineText,
  );
  if (!match) return null;
  return {
    type: match[2].toUpperCase() as CalloutType,
    markerStart: match[1].length,
    markerEnd: match[1].length + match[2].length + 3,
    rest: match[3].trim(),
  };
}

/** Returns safe URL string if protocol is allowed (http, https, mailto, obsidian), else null. */
export function sanitizeLinkUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return SAFE_URL_RE.test(trimmed) ? trimmed : null;
}

/** Splits an Obsidian wiki-link inner text `Target|Alias` into target note title and display label. */
export function parseWikiLinkParts(rawInner: string): {
  target: string;
  label: string;
} {
  const pipeIdx = rawInner.indexOf("|");
  if (pipeIdx === -1) {
    const trimmed = rawInner.trim();
    return { target: trimmed, label: trimmed };
  }
  const target = rawInner.slice(0, pipeIdx).trim();
  const label = rawInner.slice(pipeIdx + 1).trim() || target;
  return { target, label };
}

/** Finds `[[Wiki Link]]` or `[[Target|Alias]]` ranges inside a single line (ignoring inline code spans). */
export function findWikiLinksInLine(
  lineText: string,
  lineFrom: number,
): Array<{ from: number; to: number; title: string; label: string }> {
  const results: Array<{ from: number; to: number; title: string; label: string }> =
    [];
  const regex = /\[\[([^\]\n]+)\]\]/g;

  const codeSpans: Array<[number, number]> = [];
  const codeRe = /`[^`]+`/g;
  let cm: RegExpExecArray | null;
  while ((cm = codeRe.exec(lineText)) !== null) {
    codeSpans.push([cm.index, cm.index + cm[0].length]);
  }

  let match: RegExpExecArray | null;
  while ((match = regex.exec(lineText)) !== null) {
    const start = match.index;
    const end = start + match[0].length;
    const inCode = codeSpans.some(([cs, ce]) => start >= cs && end <= ce);
    if (inCode) continue;
    const { target, label } = parseWikiLinkParts(match[1]);
    if (!target) continue;
    results.push({
      from: lineFrom + start,
      to: lineFrom + end,
      title: target,
      label,
    });
  }

  return results;
}

/** Toggles a Markdown task checkbox inside a line string (`- [ ]` <-> `- [x]`). */
export function toggleTaskCheckboxInLine(lineText: string): string | null {
  const match = /^(\s*(?:[-*+]|\d+\.)\s+\[)([ xX])(\])/.exec(lineText);
  if (!match) return null;
  const nextMark = match[2] === " " ? "x" : " ";
  return (
    lineText.slice(0, match[1].length) +
    nextMark +
    lineText.slice(match[1].length + 1)
  );
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim();
  const stripped = trimmed.replace(/^\|/, "").replace(/\|$/, "");
  return stripped.split("|").map((cell) => cell.trim());
}

/**
 * Parses a GFM table block text into header and body cell arrays.
 * Gracefully normalizes rows whose column count differs slightly from the header.
 */
export function parseGfmTable(raw: string): {
  headers: string[];
  rows: string[][];
} | null {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return null;
  if (!lines[0].includes("|") || !TABLE_SEPARATOR_RE.test(lines[1])) {
    return null;
  }

  const headers = splitTableRow(lines[0]);
  if (headers.length === 0) return null;

  const colCount = headers.length;
  const rows = lines.slice(2).map((line) => {
    const cells = splitTableRow(line);
    if (cells.length >= colCount) return cells.slice(0, colCount);
    return [...cells, ...Array.from({ length: colCount - cells.length }, () => "")];
  });
  return { headers, rows };
}

/**
 * Scans document text line-by-line for Markdown tables (outside fenced code blocks).
 * Works synchronously on initial render and tolerates mismatched separator column counts.
 */
export function findTableBlocks(
  text: string,
): Array<{ from: number; to: number; raw: string }> {
  const lines = text.split("\n");
  const offsets: number[] = [];
  let pos = 0;
  for (const line of lines) {
    offsets.push(pos);
    pos += line.length + 1;
  }

  const blocks: Array<{ from: number; to: number; raw: string }> = [];
  let inFence = false;
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (/^\s*(`{3,}|~{3,})/.test(line)) {
      inFence = !inFence;
      i += 1;
      continue;
    }
    if (inFence) {
      i += 1;
      continue;
    }

    if (
      i + 1 < lines.length &&
      line.includes("|") &&
      TABLE_SEPARATOR_RE.test(lines[i + 1].trim())
    ) {
      const startLine = i;
      let endLine = i + 1;
      while (
        endLine + 1 < lines.length &&
        lines[endLine + 1].trim() !== "" &&
        lines[endLine + 1].includes("|") &&
        !/^\s*(`{3,}|~{3,})/.test(lines[endLine + 1])
      ) {
        endLine += 1;
      }

      const from = offsets[startLine];
      const to = offsets[endLine] + lines[endLine].length;
      const raw = text.slice(from, to);
      if (parseGfmTable(raw)) {
        blocks.push({ from, to, raw });
        i = endLine + 1;
        continue;
      }
    }

    i += 1;
  }

  return blocks;
}

/** Finds `<details><summary>...</summary>...</details>` blocks in document text. */
export function findDetailsBlocks(
  text: string,
): Array<{ from: number; to: number; summary: string; body: string }> {
  const regex = /<details>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi;
  const blocks: Array<{ from: number; to: number; summary: string; body: string }> =
    [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    blocks.push({
      from: match.index,
      to: match.index + match[0].length,
      summary: match[1].trim().replace(/^#{1,6}\s+/, ""),
      body: match[2].trim(),
    });
  }
  return blocks;
}
