"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
} from "@codemirror/commands";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { Compartment, EditorState, Prec } from "@codemirror/state";
import {
  EditorView,
  drawSelection,
  keymap,
  placeholder as cmPlaceholder,
} from "@codemirror/view";
import { livePreviewExtension } from "@/lib/notes/live-preview-extension";
import {
  detectActiveTrigger,
  type ActiveTrigger,
} from "@/lib/utils/markdown-helpers";

export interface CaretCoords {
  top: number;
  left: number;
}

export interface MarkdownLiveEditorHandle {
  replaceRange: (
    from: number,
    to: number,
    insert: string,
    cursorOffset?: number,
  ) => void;
  jumpToLine: (lineIndex: number) => void;
  focus: () => void;
}

interface MarkdownLiveEditorProps {
  value: string;
  spellCheck: boolean;
  placeholder?: string;
  ariaLabel?: string;
  onChange: (value: string) => void;
  onTriggerChange: (
    trigger: ActiveTrigger | null,
    coords: CaretCoords | null,
  ) => void;
  onMenuKeyDown?: (event: KeyboardEvent) => boolean;
  onOpenNoteTitle: (title: string) => void;
}

/**
 * Obsidian-style single-pane Live Preview Markdown editor powered by CodeMirror 6.
 * Renders Markdown inline outside the active cursor line while preserving 100% plain Markdown.
 */
export const MarkdownLiveEditor = forwardRef<
  MarkdownLiveEditorHandle,
  MarkdownLiveEditorProps
>(function MarkdownLiveEditor(
  {
    value,
    spellCheck,
    placeholder = "Start writing... Type / for commands or [[ to link a note.",
    ariaLabel = "Note Markdown content",
    onChange,
    onTriggerChange,
    onMenuKeyDown,
    onOpenNoteTitle,
  },
  ref,
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const spellCompartmentRef = useRef(new Compartment());

  const onChangeRef = useRef(onChange);
  const onTriggerChangeRef = useRef(onTriggerChange);
  const onMenuKeyDownRef = useRef(onMenuKeyDown);
  const onOpenNoteTitleRef = useRef(onOpenNoteTitle);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    onTriggerChangeRef.current = onTriggerChange;
  }, [onTriggerChange]);

  useEffect(() => {
    onMenuKeyDownRef.current = onMenuKeyDown;
  }, [onMenuKeyDown]);

  useEffect(() => {
    onOpenNoteTitleRef.current = onOpenNoteTitle;
  }, [onOpenNoteTitle]);

  useImperativeHandle(
    ref,
    () => ({
      replaceRange(from, to, insert, cursorOffset = 0) {
        const view = viewRef.current;
        if (!view) return;
        const safeFrom = Math.max(0, Math.min(from, view.state.doc.length));
        const safeTo = Math.max(safeFrom, Math.min(to, view.state.doc.length));
        const caret = Math.max(
          safeFrom,
          Math.min(
            safeFrom + insert.length + cursorOffset,
            view.state.doc.length - (safeTo - safeFrom) + insert.length,
          ),
        );
        view.dispatch({
          changes: { from: safeFrom, to: safeTo, insert },
          selection: { anchor: caret },
        });
        view.focus();
      },
      jumpToLine(lineIndex) {
        const view = viewRef.current;
        if (!view) return;
        const lineNumber = Math.max(
          1,
          Math.min(lineIndex + 1, view.state.doc.lines),
        );
        const line = view.state.doc.line(lineNumber);
        view.dispatch({
          selection: { anchor: line.from },
          effects: EditorView.scrollIntoView(line.from, { y: "start", yMargin: 24 }),
        });
        view.focus();
      },
      focus() {
        viewRef.current?.focus();
      },
    }),
    [],
  );

  useEffect(() => {
    const parent = containerRef.current;
    if (!parent) return;

    const spellCompartment = spellCompartmentRef.current;

    const menuKeymap = Prec.highest(
      keymap.of([
        {
          key: "ArrowDown",
          run: () =>
            onMenuKeyDownRef.current?.(
              new KeyboardEvent("keydown", { key: "ArrowDown" }),
            ) ?? false,
        },
        {
          key: "ArrowUp",
          run: () =>
            onMenuKeyDownRef.current?.(
              new KeyboardEvent("keydown", { key: "ArrowUp" }),
            ) ?? false,
        },
        {
          key: "Enter",
          run: () =>
            onMenuKeyDownRef.current?.(
              new KeyboardEvent("keydown", { key: "Enter" }),
            ) ?? false,
        },
        {
          key: "Tab",
          run: () =>
            onMenuKeyDownRef.current?.(
              new KeyboardEvent("keydown", { key: "Tab" }),
            ) ?? false,
        },
        {
          key: "Escape",
          run: () =>
            onMenuKeyDownRef.current?.(
              new KeyboardEvent("keydown", { key: "Escape" }),
            ) ?? false,
        },
      ]),
    );

    const state = EditorState.create({
      doc: value,
      extensions: [
        history(),
        drawSelection(),
        EditorView.lineWrapping,
        markdown({ base: markdownLanguage }),
        cmPlaceholder(placeholder),
        spellCompartment.of(
          EditorView.contentAttributes.of({
            spellcheck: spellCheck ? "true" : "false",
            "aria-label": ariaLabel,
          }),
        ),
        livePreviewExtension({
          onOpenNoteTitle: (title) => onOpenNoteTitleRef.current(title),
        }),
        menuKeymap,
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
          if (update.docChanged || update.selectionSet) {
            const head = update.state.selection.main.head;
            const docText = update.state.doc.toString();
            const detected = detectActiveTrigger(docText, head);
            if (!detected) {
              onTriggerChangeRef.current(null, null);
              return;
            }
            const coords = update.view.coordsAtPos(head);
            const rect = parent.getBoundingClientRect();
            const relative = coords
              ? {
                  top: Math.max(0, coords.bottom - rect.top + 6),
                  left: Math.max(0, Math.min(coords.left - rect.left, Math.max(0, rect.width - 268))),
                }
              : null;
            onTriggerChangeRef.current(detected, relative);
          }
        }),
        EditorView.domEventHandlers({
          blur: () => {
            onTriggerChangeRef.current(null, null);
            return false;
          },
        }),
      ],
    });

    const view = new EditorView({ state, parent });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Editor is mounted once per component key (note.id). External value sync handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep CM6 doc in sync with external changes (e.g. remote sync)
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  // Update spellcheck dynamically without rebuilding EditorView
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: spellCompartmentRef.current.reconfigure(
        EditorView.contentAttributes.of({
          spellcheck: spellCheck ? "true" : "false",
          "aria-label": ariaLabel,
        }),
      ),
    });
  }, [spellCheck, ariaLabel]);

  return (
    <div
      ref={containerRef}
      className="taskry-cm-editor min-h-[440px] flex-1"
    />
  );
});
