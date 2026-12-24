import { describe, expect, it } from "vitest";
import {
  detectActiveTrigger,
  extractHeadings,
  filterSlashCommands,
  indentLines,
  insertBlockTemplate,
  parseCalloutMarker,
  slugifyHeading,
  splitToggleBlocks,
  toggleInlineWrap,
  toggleLinePrefix,
  transformWikiLinks,
} from "@/lib/utils/markdown-helpers";

describe("rich markdown notes helpers", () => {
  it("extracts headings for TOC while ignoring fenced code blocks and deduplicating IDs", () => {
    const md = [
      "# Overview",
      "Some intro",
      "```md",
      "# Not a heading",
      "```",
      "## Details",
      "## Details",
    ].join("\n");

    expect(extractHeadings(md)).toEqual([
      { id: "overview", level: 1, text: "Overview", line: 0 },
      { id: "details", level: 2, text: "Details", line: 5 },
      { id: "details-1", level: 2, text: "Details", line: 6 },
    ]);
    expect(slugifyHeading("Hello, World!")).toBe("hello-world");
  });

  it("detects slash commands and wiki links at cursor position", () => {
    expect(detectActiveTrigger("/cal", 4)).toEqual({
      type: "slash",
      start: 0,
      end: 4,
      query: "cal",
    });
    expect(detectActiveTrigger("hello /cal", 10)).toBeNull();
    expect(detectActiveTrigger("see [[Meet", 10)).toEqual({
      type: "wiki",
      start: 4,
      end: 10,
      query: "Meet",
    });
    expect(detectActiveTrigger("see [[Done]] text", 17)).toBeNull();
  });

  it("filters slash commands by keyword and label", () => {
    const callouts = filterSlashCommands("callout");
    expect(callouts.length).toBeGreaterThanOrEqual(5);
    expect(filterSlashCommands("toggle").map((c) => c.id)).toContain("toggle-text");
  });

  it("indents and unindents multi-line selections cleanly", () => {
    const text = "alpha\nbeta\ngamma";
    const indented = indentLines(text, 0, 10, false);
    expect(indented.value).toBe("  alpha\n  beta\ngamma");

    const outdented = indentLines(indented.value, 0, 14, true);
    expect(outdented.value).toBe("alpha\nbeta\ngamma");
  });

  it("parses GitHub callout markers", () => {
    expect(parseCalloutMarker("[!NOTE]\nBody text")).toEqual({
      type: "NOTE",
      rest: "Body text",
    });
    expect(parseCalloutMarker("[!WARNING]")).toEqual({
      type: "WARNING",
      rest: "",
    });
    expect(parseCalloutMarker("Regular blockquote")).toBeNull();
  });

  it("transforms wiki links outside code fences", () => {
    const md = "Link to [[Sprint Plan]]\n```\n[[Ignore Me]]\n```";
    expect(transformWikiLinks(md)).toBe(
      "Link to [Sprint Plan](#taskry-note:Sprint%20Plan)\n```\n[[Ignore Me]]\n```",
    );
  });

  it("splits portable <details><summary> toggle blocks", () => {
    const md = "Before\n\n<details>\n<summary>More info</summary>\n\nHidden body\n\n</details>\n\nAfter";
    const segments = splitToggleBlocks(md);
    expect(segments).toHaveLength(3);
    expect(segments[1]).toEqual({
      type: "details",
      summary: "More info",
      content: "Hidden body",
    });
  });

  it("toggles inline wrappers on and off cleanly", () => {
    const wrapped = toggleInlineWrap("hello world", 6, 11, "**", "**", "bold");
    expect(wrapped.value).toBe("hello **world**");

    const unwrapped = toggleInlineWrap(
      wrapped.value,
      wrapped.selectionStart,
      wrapped.selectionEnd,
      "**",
      "**",
      "bold",
    );
    expect(unwrapped.value).toBe("hello world");
  });

  it("toggles and replaces line prefixes for headings, bullets, and ordered lists", () => {
    const h1 = toggleLinePrefix("Title", 2, 2, "# ");
    expect(h1.value).toBe("# Title");

    const h2 = toggleLinePrefix(h1.value, 2, 2, "## ");
    expect(h2.value).toBe("## Title");

    const plain = toggleLinePrefix(h2.value, 2, 2, "## ");
    expect(plain.value).toBe("Title");

    const list = toggleLinePrefix("one\ntwo", 0, 7, "1. ");
    expect(list.value).toBe("1. one\n2. two");

    const unlisted = toggleLinePrefix(list.value, 0, list.value.length, "1. ");
    expect(unlisted.value).toBe("one\ntwo");
  });

  it("inserts block templates on their own line and places caret inside", () => {
    const result = insertBlockTemplate("Intro", 5, 5, "```\n\n```", -4);
    expect(result.value).toBe("Intro\n```\n\n```");
    expect(result.value.slice(result.selectionStart, result.selectionStart + 1)).toBe(
      "\n",
    );
  });
});
