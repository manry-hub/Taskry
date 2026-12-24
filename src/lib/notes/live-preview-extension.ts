import {
  RangeSetBuilder,
  StateField,
  type EditorState,
  type Extension,
  type Transaction,
} from "@codemirror/state";
import { syntaxTree } from "@codemirror/language";
import {
  Decoration,
  EditorView,
  type DecorationSet,
} from "@codemirror/view";
import type { CalloutType } from "@/lib/utils/markdown-helpers";
import {
  CALLOUT_CLASS,
  MARKDOWN_LINK_RE,
  findDetailsBlocks,
  findTableBlocks,
  findWikiLinksInLine,
  parseCalloutHeaderLine,
  sanitizeLinkUrl,
  selectionOnLine,
  selectionOverlapsRange,
} from "@/lib/notes/markdown-parsers";
import {
  BulletWidget,
  CalloutBadgeWidget,
  CheckboxWidget,
  DetailsBlockWidget,
  ExternalLinkWidget,
  HorizontalRuleWidget,
  TableBlockWidget,
  WikiLinkWidget,
  livePreviewCallbacksFacet,
  type LivePreviewCallbacks,
} from "@/lib/notes/live-preview-widgets";

export {
  findDetailsBlocks,
  findTableBlocks,
  findWikiLinksInLine,
  parseCalloutHeaderLine,
  parseGfmTable,
  parseWikiLinkParts,
  sanitizeLinkUrl,
  selectionOnLine,
  selectionOverlapsRange,
  toggleTaskCheckboxInLine,
} from "@/lib/notes/markdown-parsers";

export {
  livePreviewCallbacksFacet,
  type LivePreviewCallbacks,
} from "@/lib/notes/live-preview-widgets";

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

  const replacedBlocks: Array<{ from: number; to: number }> = [];
  const insideReplacedBlock = (from: number, to: number) =>
    replacedBlocks.some((b) => from >= b.from && to <= b.to);

  // 1) Collapsible <details><summary>...</summary>...</details> blocks
  const fullText = doc.toString();
  for (const blk of findDetailsBlocks(fullText)) {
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
  for (const tbl of findTableBlocks(fullText)) {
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
  const codeBlockRanges: Array<{ from: number; to: number }> = [];

  syntaxTree(state).iterate({
    enter(node) {
      const { name, from, to } = node;

      if (name === "FencedCode") {
        codeBlockRanges.push({ from, to });
        return false;
      }

      if (name === "Table") {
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
          const match = MARKDOWN_LINK_RE.exec(raw);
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

  // 3) Line-by-line decorations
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

    if (inFence || codeBlockRanges.some((b) => lineFrom >= b.from && lineTo <= b.to)) {
      push(
        lineFrom,
        lineFrom,
        Decoration.line({ class: "cm-md-codeblock" }),
        -1,
      );
      continue;
    }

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

    const taskMatch = /^(\s*)([-*+]|\d+\.)(\s+)\[([ xX])\](\s|$)/.exec(text);
    if (taskMatch) {
      const checked = taskMatch[4].toLowerCase() === "x";
      const markerStart = lineFrom + taskMatch[1].length;
      const bracketCharPos =
        markerStart + taskMatch[2].length + taskMatch[3].length + 1;
      const replaceEnd = bracketCharPos + 2;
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

    for (const wl of findWikiLinksInLine(text, lineFrom)) {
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

  pending.sort((a, b) => {
    if (a.from !== b.from) return a.from - b.from;
    if (a.side !== b.side) return a.side - b.side;
    return a.to - b.to;
  });

  const builder = new RangeSetBuilder<Decoration>();
  let lastReplaceTo = -1;
  for (const item of pending) {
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
