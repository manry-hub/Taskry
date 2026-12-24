import { Facet } from "@codemirror/state";
import { WidgetType, type EditorView } from "@codemirror/view";
import type { CalloutType } from "@/lib/utils/markdown-helpers";
import {
  CALLOUT_CLASS,
  CALLOUT_LABELS,
  parseGfmTable,
  parseWikiLinkParts,
  sanitizeLinkUrl,
} from "@/lib/notes/markdown-parsers";

export interface LivePreviewCallbacks {
  onOpenNoteTitle?: (title: string) => void;
}

export const livePreviewCallbacksFacet = Facet.define<
  LivePreviewCallbacks,
  LivePreviewCallbacks
>({
  combine: (values) => values[values.length - 1] ?? {},
});

/** Creates a safe clickable link element shared by external link and inline widget renderers. */
export function createLinkElement(label: string, url: string): HTMLAnchorElement {
  const a = document.createElement("a");
  a.href = url;
  if (/^https?:/i.test(url)) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
  a.className = "cm-md-link";
  a.textContent = label;
  a.addEventListener("mousedown", (e) => e.stopPropagation());
  a.addEventListener("click", (e) => e.stopPropagation());
  return a;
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
        parent.appendChild(createLinkElement(match[3], safeUrl));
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

export class BulletWidget extends WidgetType {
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

export class CheckboxWidget extends WidgetType {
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
    input.setAttribute(
      "aria-label",
      this.checked ? "Completed task" : "Incomplete task",
    );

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

export class HorizontalRuleWidget extends WidgetType {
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

export class CalloutBadgeWidget extends WidgetType {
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

export class WikiLinkWidget extends WidgetType {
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

export class ExternalLinkWidget extends WidgetType {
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
    return createLinkElement(this.label, this.url);
  }

  ignoreEvent() {
    return true;
  }
}

export class TableBlockWidget extends WidgetType {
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

export class DetailsBlockWidget extends WidgetType {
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
