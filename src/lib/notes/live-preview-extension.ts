import {
  Facet,
  RangeSetBuilder,
  StateField,
  type EditorState,
  type Extension,
  type SelectionRange,
  type Transaction,
} from "@codemirror/state";
import { syntaxTree } from "@codemirror/language";
import {
  Decoration,
  EditorView,
  WidgetType,
  type DecorationSet,
} from "@codemirror/view";
import type { CalloutType } from "@/lib/utils/markdown-helpers";

export interface LivePreviewCallbacks {
  onOpenNoteTitle?: (title: string) => void;
}

export const livePreviewCallbacksFacet = Facet.define<
  LivePreviewCallbacks,
  LivePreviewCallbacks
>({
  combine: (values) => values[values.length - 1] ?? {},
});

const CALLOUT_LABELS: Record<CalloutType, string> = {
  NOTE: "Note",
  TIP: "Tip",
  IMPORTANT: "Important",
  WARNING: "Warning",
  CAUTION: "Caution",
};

const CALLOUT_CLASS: Record<CalloutType, string> = {
  NOTE: "cm-md-callout-note",
  TIP: "cm-md-callout-tip",
  IMPORTANT: "cm-md-callout-important",
  WARNING: "cm-md-callout-warning",
  CAUTION: "cm-md-callout-caution",
};

const SAFE_URL_RE = /^(https?:|mailto:|obsidian:)/i;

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
    markerEnd: match[1].length + match[2].length + 3, // "[!TYPE]"
    rest: match[3].trim(),
  };
}

/** Returns safe URL string if protocol is allowed (http, https, mailto), else null. */
export function sanitizeLinkUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (SAFE_URL_RE.test(trimmed)) return trimmed;
  return null;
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

  // Track inline backtick spans on the line so we skip [[foo]] inside `code`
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

const TABLE_SEPARATOR_RE = /^\|?(?:\s*:?-{2,}:?\s*\|)+\s*(?::?-{2,}:?\s*)?\|?$/;

/** Splits a GFM table row line into trimmed cell strings. */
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

/** Safely renders inline Markdown inside widgets using DOM nodes (supports balanced parens in URLs). */
function appendInlineMarkdown(
  parent: HTMLElement,
  text: string,
  view: EditorView,
): void {
  const tokenRe =
    /(\[\[([^\]\n]+)\]\]|\[([^\]]+)\]\(((?:[^\s()]+|\([^\s()]*\))+)\)|\*\*([^*]+)\*\*|~~([^~]+)~~|`([^`]+)`|\*([^*]+)\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
    }

    if (match[2] !== undefined) {
      const { target, label } = parseWikiLinkParts(match[2]);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "taskry-wikilink cm-md-wikilink";
      btn.textContent = label;
      btn.title = `Open note: ${target}`;
      btn.addEventListener("mousedown", (e) => {
        e.preventDefault();
        e.stopPropagation();
      });
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const cb = view.state.facet(livePreviewCallbacksFacet).onOpenNoteTitle;
        cb?.(target);
      });
      parent.appendChild(btn);
    } else if (match[3] !== undefined && match[4] !== undefined) {
      const safeUrl = sanitizeLinkUrl(match[4]);
      if (safeUrl) {
        const a = document.createElement("a");
        a.href = safeUrl;
        if (/^https?:/i.test(safeUrl)) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        a.className = "cm-md-link";
        a.textContent = match[3];
        a.addEventListener("mousedown", (e) => e.stopPropagation());
        a.addEventListener("click", (e) => e.stopPropagation());
        parent.appendChild(a);
      } else {
        parent.appendChild(document.createTextNode(match[0]));
      }
    } else if (match[5] !== undefined) {
      const strong = document.createElement("strong");
      strong.textContent = match[5];
      parent.appendChild(strong);
    } else if (match[6] !== undefined) {
      const del = document.createElement("del");
      del.textContent = match[6];
      parent.appendChild(del);
    } else if (match[7] !== undefined) {
      const code = document.createElement("code");
      code.className = "cm-md-code";
      code.textContent = match[7];
      parent.appendChild(code);
    } else if (match[8] !== undefined) {
      const em = document.createElement("em");
      em.textContent = match[8];
      parent.appendChild(em);
    }

    lastIndex = tokenRe.lastIndex;
  }

  if (lastIndex < text.length) {
    parent.appendChild(document.createTextNode(text.slice(lastIndex)));
  }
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

class BulletWidget extends WidgetType {
  toDOM() {
    const span = document.createElement("span");
    span.className = "cm-md-bullet";
    span.setAttribute("aria-hidden", "true");
    span.textContent = "•";
    return span;
  }

  ignoreEvent() {
    return false;
  }
}

class CheckboxWidget extends WidgetType {
  constructor(
    readonly checked: boolean,
    readonly charFrom: number,
  ) {
    super();
  }

  eq(other: CheckboxWidget) {
    return other.checked === this.checked && other.charFrom === this.charFrom;
  }

  toDOM(view: EditorView) {
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = this.checked;
    input.className = "cm-md-checkbox";
    input.setAttribute("aria-label", this.checked ? "Completed task" : "Incomplete task");

    input.addEventListener("mousedown", (e) => {
      e.preventDefault();
      e.stopPropagation();
    });

    input.addEventListener("click", (e) => {
      e.stopPropagation();
      const next = this.checked ? " " : "x";
      view.dispatch({
        changes: { from: this.charFrom, to: this.charFrom + 1, insert: next },
      });
    });

    return input;
  }

  ignoreEvent() {
    return true;
  }
}

class HorizontalRuleWidget extends WidgetType {
  toDOM() {
    const hr = document.createElement("span");
    hr.className = "cm-md-hr";
    hr.setAttribute("role", "separator");
    return hr;
  }

  ignoreEvent() {
    return false;
  }
}

class CalloutBadgeWidget extends WidgetType {
  constructor(
    readonly type: CalloutType,
    readonly extraText: string,
  ) {
    super();
  }

  eq(other: CalloutBadgeWidget) {
    return other.type === this.type && other.extraText === this.extraText;
  }

  toDOM() {
    const wrap = document.createElement("span");
    wrap.className = `cm-md-callout-badge ${CALLOUT_CLASS[this.type]}`;
    wrap.textContent = CALLOUT_LABELS[this.type];
    if (this.extraText) {
      const rest = document.createElement("span");
      rest.className = "cm-md-callout-badge-rest";
      rest.textContent = ` ${this.extraText}`;
      wrap.appendChild(rest);
    }
    return wrap;
  }

  ignoreEvent() {
    return false;
  }
}

class WikiLinkWidget extends WidgetType {
  constructor(
    readonly title: string,
    readonly label: string = title,
  ) {
    super();
  }

  eq(other: WikiLinkWidget) {
    return other.title === this.title && other.label === this.label;
  }

  toDOM(view: EditorView) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "taskry-wikilink cm-md-wikilink";
    btn.textContent = this.label;
    btn.title = `Open note: ${this.title}`;

    btn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      e.stopPropagation();
    });

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const cb = view.state.facet(livePreviewCallbacksFacet).onOpenNoteTitle;
      cb?.(this.title);
    });

    return btn;
  }

  ignoreEvent() {
    return true;
  }
}

class ExternalLinkWidget extends WidgetType {
  constructor(
    readonly label: string,
    readonly url: string,
  ) {
    super();
  }

  eq(other: ExternalLinkWidget) {
    return other.label === this.label && other.url === this.url;
  }

  toDOM() {
    const a = document.createElement("a");
    a.href = this.url;
    if (/^https?:/i.test(this.url)) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    a.className = "cm-md-link";
    a.textContent = this.label;

    a.addEventListener("mousedown", (e) => {
      e.stopPropagation();
    });

    a.addEventListener("click", (e) => {
      e.stopPropagation();
    });

    return a;
  }

  ignoreEvent() {
    return true;
  }
}

class TableBlockWidget extends WidgetType {
  constructor(
    readonly raw: string,
    readonly blockFrom: number,
  ) {
    super();
  }

  eq(other: TableBlockWidget) {
    return other.raw === this.raw && other.blockFrom === this.blockFrom;
  }

  toDOM(view: EditorView) {
    const wrap = document.createElement("div");
    wrap.className = "cm-md-table-widget";
    const parsed = parseGfmTable(this.raw);

    if (parsed) {
      const table = document.createElement("table");
      const thead = document.createElement("thead");
      const headerRow = document.createElement("tr");
      for (const h of parsed.headers) {
        const th = document.createElement("th");
        appendInlineMarkdown(th, h, view);
        headerRow.appendChild(th);
      }
      thead.appendChild(headerRow);
      table.appendChild(thead);

      const tbody = document.createElement("tbody");
      for (const r of parsed.rows) {
        const tr = document.createElement("tr");
        for (const cell of r) {
          const td = document.createElement("td");
          appendInlineMarkdown(td, cell, view);
          tr.appendChild(td);
        }
        tbody.appendChild(tr);
      }
      table.appendChild(tbody);
      wrap.appendChild(table);
    } else {
      wrap.textContent = this.raw;
    }

    wrap.title = "Click to edit table Markdown";
    wrap.addEventListener("mousedown", (e) => {
      e.preventDefault();
      view.dispatch({
        selection: { anchor: this.blockFrom },
      });
      view.focus();
    });

    return wrap;
  }

  ignoreEvent() {
    return true;
  }
}

class DetailsBlockWidget extends WidgetType {
  constructor(
    readonly summary: string,
    readonly body: string,
    readonly blockFrom: number,
  ) {
    super();
  }

  eq(other: DetailsBlockWidget) {
    return (
      other.summary === this.summary &&
      other.body === this.body &&
      other.blockFrom === this.blockFrom
    );
  }

  toDOM(view: EditorView) {
    const details = document.createElement("details");
    details.className = "taskry-toggle cm-md-toggle-widget";

    const summary = document.createElement("summary");
    summary.className = "cm-md-toggle-summary";
    const titleSpan = document.createElement("span");
    titleSpan.textContent = this.summary || "Toggle";
    summary.appendChild(titleSpan);

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "cm-md-toggle-edit";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      view.dispatch({ selection: { anchor: this.blockFrom } });
      view.focus();
    });
    summary.appendChild(editBtn);

    const bodyDiv = document.createElement("div");
    bodyDiv.className = "taskry-toggle-body cm-md-toggle-body";
    appendInlineMarkdown(bodyDiv, this.body, view);

    details.appendChild(summary);
    details.appendChild(bodyDiv);

    return details;
  }

  ignoreEvent() {
    return true;
  }
}

interface PendingDecoration {
  from: number;
  to: number;
  side: number;
  deco: Decoration;
}

function buildLivePreviewDecorations(state: EditorState): DecorationSet {
  const doc = state.doc;
  const ranges = state.selection.ranges;
  const pending: PendingDecoration[] = [];

  const push = (from: number, to: number, deco: Decoration, side = 0) => {
    pending.push({ from, to, side, deco });
  };

  // Track multi-line block ranges replaced by widgets so line/inline rules skip them
  const replacedBlocks: Array<{ from: number; to: number }> = [];
  const insideReplacedBlock = (from: number, to: number) =>
    replacedBlocks.some((b) => from >= b.from && to <= b.to);

  // 1) Collapsible <details><summary>...</summary>...</details> blocks
  const fullText = doc.toString();
  const detailsBlocks = findDetailsBlocks(fullText);
  for (const blk of detailsBlocks) {
    if (!selectionOverlapsRange(ranges, blk.from, blk.to)) {
      replacedBlocks.push({ from: blk.from, to: blk.to });
      push(
        blk.from,
        blk.to,
        Decoration.replace({
          widget: new DetailsBlockWidget(blk.summary, blk.body, blk.from),
          block: true,
        }),
        0,
      );
    }
  }

  // 1b) Line-scanned GFM tables (instant on first render, tolerates mismatched separators)
  const scannedTables = findTableBlocks(fullText);
  for (const tbl of scannedTables) {
    if (
      !insideReplacedBlock(tbl.from, tbl.to) &&
      !selectionOverlapsRange(ranges, tbl.from, tbl.to)
    ) {
      replacedBlocks.push({ from: tbl.from, to: tbl.to });
      push(
        tbl.from,
        tbl.to,
        Decoration.replace({
          widget: new TableBlockWidget(tbl.raw, tbl.from),
          block: true,
        }),
        0,
      );
    }
  }

  // 2) Walk syntax tree for inline marks and GFM tables
  const tableRanges: Array<{ from: number; to: number }> = [];
  const codeBlockRanges: Array<{ from: number; to: number }> = [];

  syntaxTree(state).iterate({
    enter(node) {
      const { name, from, to } = node;

      if (name === "FencedCode") {
        codeBlockRanges.push({ from, to });
        return false;
      }

      if (name === "Table") {
        tableRanges.push({ from, to });
        if (
          !insideReplacedBlock(from, to) &&
          !selectionOverlapsRange(ranges, from, to)
        ) {
          replacedBlocks.push({ from, to });
          push(
            from,
            to,
            Decoration.replace({
              widget: new TableBlockWidget(doc.sliceString(from, to), from),
              block: true,
            }),
            0,
          );
        }
        return false;
      }

      if (insideReplacedBlock(from, to)) return false;

      if (name === "StrongEmphasis") {
        const active = selectionOverlapsRange(ranges, from, to);
        push(from, to, Decoration.mark({ class: "cm-md-strong" }), 1);
        if (!active) {
          const text = doc.sliceString(from, to);
          if (
            text.length >= 4 &&
            ((text.startsWith("**") && text.endsWith("**")) ||
              (text.startsWith("__") && text.endsWith("__")))
          ) {
            push(from, from + 2, Decoration.replace({}), 0);
            push(to - 2, to, Decoration.replace({}), 0);
          }
        }
        return true;
      }

      if (name === "Emphasis") {
        const active = selectionOverlapsRange(ranges, from, to);
        push(from, to, Decoration.mark({ class: "cm-md-em" }), 1);
        if (!active) {
          const text = doc.sliceString(from, to);
          if (
            text.length >= 2 &&
            ((text.startsWith("*") && text.endsWith("*")) ||
              (text.startsWith("_") && text.endsWith("_")))
          ) {
            push(from, from + 1, Decoration.replace({}), 0);
            push(to - 1, to, Decoration.replace({}), 0);
          }
        }
        return true;
      }

      if (name === "Strikethrough") {
        const active = selectionOverlapsRange(ranges, from, to);
        push(from, to, Decoration.mark({ class: "cm-md-strike" }), 1);
        if (!active) {
          const text = doc.sliceString(from, to);
          if (text.length >= 4 && text.startsWith("~~") && text.endsWith("~~")) {
            push(from, from + 2, Decoration.replace({}), 0);
            push(to - 2, to, Decoration.replace({}), 0);
          }
        }
        return true;
      }

      if (name === "InlineCode") {
        const active = selectionOverlapsRange(ranges, from, to);
        push(from, to, Decoration.mark({ class: "cm-md-code" }), 1);
        if (!active) {
          const text = doc.sliceString(from, to);
          const openMatch = /^`+/.exec(text);
          const closeMatch = /`+$/.exec(text);
          if (
            openMatch &&
            closeMatch &&
            text.length > openMatch[0].length + closeMatch[0].length
          ) {
            push(from, from + openMatch[0].length, Decoration.replace({}), 0);
            push(to - closeMatch[0].length, to, Decoration.replace({}), 0);
          }
        }
        return false;
      }

      if (name === "Link") {
        const active = selectionOverlapsRange(ranges, from, to);
        if (!active) {
          const raw = doc.sliceString(from, to);
          const match = /^\[([^\]]+)\]\(((?:[^\s()]+|\([^\s()]*\))+)\)$/.exec(raw);
          if (match) {
            const safeUrl = sanitizeLinkUrl(match[2]);
            if (safeUrl) {
              push(
                from,
                to,
                Decoration.replace({
                  widget: new ExternalLinkWidget(match[1], safeUrl),
                }),
                0,
              );
              return false;
            }
          }
        }
        return true;
      }

      return true;
    },
  });

  // 3) Line-by-line decorations: headings, bullets, checkboxes, blockquotes, callouts, code blocks, HR, wiki links
  let inFence = false;
  let activeCallout: CalloutType | null = null;

  for (let lineNo = 1; lineNo <= doc.lines; lineNo += 1) {
    const line = doc.line(lineNo);
    const { from: lineFrom, to: lineTo, text } = line;
    const isActiveLine = selectionOnLine(ranges, lineFrom, lineTo);

    if (insideReplacedBlock(lineFrom, lineTo)) {
      activeCallout = null;
      continue;
    }

    // Track fenced code blocks reliably even before Lezer finishes parsing
    if (/^\s*(`{3,}|~{3,})/.test(text)) {
      const openingFence = !inFence;
      inFence = !inFence;
      activeCallout = null;
      push(
        lineFrom,
        lineFrom,
        Decoration.line({
          class: openingFence
            ? "cm-md-codeblock cm-md-codeblock-start"
            : "cm-md-codeblock cm-md-codeblock-end",
        }),
        -1,
      );
      if (!isActiveLine) {
        push(lineFrom, lineTo, Decoration.mark({ class: "cm-md-syntax-muted" }), 1);
      }
      continue;
    }

    if (inFence) {
      push(
        lineFrom,
        lineFrom,
        Decoration.line({ class: "cm-md-codeblock" }),
        -1,
      );
      continue;
    }

    // Skip lines inside parsed code blocks (safety)
    const inTreeFence = codeBlockRanges.some(
      (b) => lineFrom >= b.from && lineTo <= b.to,
    );
    if (inTreeFence) {
      push(
        lineFrom,
        lineFrom,
        Decoration.line({ class: "cm-md-codeblock" }),
        -1,
      );
      continue;
    }

    // Horizontal rule
    if (/^\s*(?:---+|===+|\*\*\*+)\s*$/.test(text) && !/^===+$/.test(text.trim())) {
      activeCallout = null;
      if (!isActiveLine) {
        push(
          lineFrom,
          lineTo,
          Decoration.replace({ widget: new HorizontalRuleWidget() }),
          0,
        );
      }
      continue;
    }

    // Headings (# .. ######)
    const headingMatch = /^(#{1,6})(\s+)/.exec(text);
    if (headingMatch) {
      activeCallout = null;
      const level = headingMatch[1].length;
      push(
        lineFrom,
        lineFrom,
        Decoration.line({ class: `cm-md-heading cm-md-h${level}` }),
        -1,
      );
      if (!isActiveLine) {
        push(lineFrom, lineFrom + headingMatch[0].length, Decoration.replace({}), 0);
      }
    }

    // Blockquotes & GitHub Callouts
    const calloutHeader = parseCalloutHeaderLine(text);
    if (calloutHeader) {
      activeCallout = calloutHeader.type;
      push(
        lineFrom,
        lineFrom,
        Decoration.line({
          class: `cm-md-callout cm-md-callout-head ${CALLOUT_CLASS[activeCallout]}`,
        }),
        -1,
      );
      if (!isActiveLine) {
        push(
          lineFrom,
          lineTo,
          Decoration.replace({
            widget: new CalloutBadgeWidget(calloutHeader.type, calloutHeader.rest),
          }),
          0,
        );
      }
      continue;
    }

    const quoteMatch = /^(\s*>\s?)/.exec(text);
    if (quoteMatch) {
      if (activeCallout) {
        push(
          lineFrom,
          lineFrom,
          Decoration.line({
            class: `cm-md-callout ${CALLOUT_CLASS[activeCallout]}`,
          }),
          -1,
        );
      } else {
        push(
          lineFrom,
          lineFrom,
          Decoration.line({ class: "cm-md-blockquote" }),
          -1,
        );
      }
      if (!isActiveLine) {
        push(lineFrom, lineFrom + quoteMatch[0].length, Decoration.replace({}), 0);
      }
    } else {
      activeCallout = null;
    }

    // Task list checkbox: - [ ] / - [x]
    const taskMatch = /^(\s*)([-*+]|\d+\.)(\s+)\[([ xX])\](\s|$)/.exec(text);
    if (taskMatch) {
      const checked = taskMatch[4].toLowerCase() === "x";
      const markerStart = lineFrom + taskMatch[1].length;
      const bracketCharPos =
        markerStart + taskMatch[2].length + taskMatch[3].length + 1;
      const replaceEnd = bracketCharPos + 2; // includes `x]`
      push(
        lineFrom,
        lineFrom,
        Decoration.line({
          class: checked ? "cm-md-task cm-md-task-done" : "cm-md-task",
        }),
        -1,
      );
      if (!isActiveLine) {
        push(
          markerStart,
          replaceEnd,
          Decoration.replace({
            widget: new CheckboxWidget(checked, bracketCharPos),
          }),
          0,
        );
      }
    } else {
      // Unordered bullet list: - item / * item / + item
      const bulletMatch = /^(\s*)([-*+])(\s+)/.exec(text);
      if (bulletMatch && !isActiveLine) {
        const markerStart = lineFrom + bulletMatch[1].length;
        const markerEnd = markerStart + bulletMatch[2].length;
        push(
          markerStart,
          markerEnd,
          Decoration.replace({ widget: new BulletWidget() }),
          0,
        );
      }
    }

    // Wiki links: [[Note Title]] or [[Note Title|Alias]]
    const wikiLinks = findWikiLinksInLine(text, lineFrom);
    for (const wl of wikiLinks) {
      if (!selectionOverlapsRange(ranges, wl.from, wl.to)) {
        push(
          wl.from,
          wl.to,
          Decoration.replace({ widget: new WikiLinkWidget(wl.title, wl.label) }),
          0,
        );
      }
    }
  }

  // Sort strictly by (from, side, to) for RangeSetBuilder
  pending.sort((a, b) => {
    if (a.from !== b.from) return a.from - b.from;
    if (a.side !== b.side) return a.side - b.side;
    return a.to - b.to;
  });

  const builder = new RangeSetBuilder<Decoration>();
  let lastReplaceTo = -1;
  for (const item of pending) {
    // Avoid overlapping replace ranges inside the same span
    const isReplace = item.deco.spec && "widget" in item.deco.spec;
    const isEmptyReplace =
      item.deco.spec &&
      Object.keys(item.deco.spec).length === 0 &&
      item.from < item.to;
    if (isReplace || isEmptyReplace) {
      if (item.from < lastReplaceTo) continue;
      lastReplaceTo = Math.max(lastReplaceTo, item.to);
    }
    builder.add(item.from, item.to, item.deco);
  }

  return builder.finish();
}

const livePreviewField = StateField.define<DecorationSet>({
  create(state) {
    return buildLivePreviewDecorations(state);
  },
  update(value: DecorationSet, tr: Transaction) {
    if (
      tr.docChanged ||
      tr.selection ||
      syntaxTree(tr.startState) !== syntaxTree(tr.state)
    ) {
      return buildLivePreviewDecorations(tr.state);
    }
    return value;
  },
  provide: (f) => EditorView.decorations.from(f),
});

/** Creates the Obsidian-style Live Preview CodeMirror 6 extension. */
export function livePreviewExtension(
  callbacks: LivePreviewCallbacks = {},
): Extension {
  return [livePreviewCallbacksFacet.of(callbacks), livePreviewField];
}
