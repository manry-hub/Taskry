import { describe, expect, it } from "vitest";
import {
  findDetailsBlocks,
  findTableBlocks,
  findWikiLinksInLine,
  parseCalloutHeaderLine,
  parseGfmTable,
  parseWikiLinkParts,
  sanitizeLinkUrl,
  selectionOverlapsRange,
  toggleTaskCheckboxInLine,
} from "@/lib/notes/live-preview-extension";

describe("live preview helpers", () => {
  it("detects selection overlap inclusively", () => {
    expect(selectionOverlapsRange([{ from: 5, to: 5 }], 0, 4)).toBe(false);
    expect(selectionOverlapsRange([{ from: 5, to: 5 }], 5, 10)).toBe(true);
    expect(selectionOverlapsRange([{ from: 2, to: 8 }], 5, 10)).toBe(true);
    expect(selectionOverlapsRange([{ from: 11, to: 15 }], 5, 10)).toBe(false);
  });

  it("parses GitHub callout header lines", () => {
    expect(parseCalloutHeaderLine("> [!NOTE]")).toEqual({
      type: "NOTE",
      markerStart: 2,
      markerEnd: 9,
      rest: "",
    });
    expect(parseCalloutHeaderLine("> [!warning] Watch out")).toEqual({
      type: "WARNING",
      markerStart: 2,
      markerEnd: 12,
      rest: "Watch out",
    });
    expect(parseCalloutHeaderLine("> Regular quote")).toBeNull();
  });

  it("sanitizes allowed link protocols and rejects unsafe schemes", () => {
    expect(sanitizeLinkUrl("https://example.com")).toBe("https://example.com");
    expect(sanitizeLinkUrl("http://localhost:3000")).toBe("http://localhost:3000");
    expect(sanitizeLinkUrl("mailto:hi@example.com")).toBe("mailto:hi@example.com");
    expect(sanitizeLinkUrl("obsidian://open?vault=ObsidianVault&file=Test")).toBe(
      "obsidian://open?vault=ObsidianVault&file=Test",
    );
    expect(sanitizeLinkUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeLinkUrl("data:text/html,hi")).toBeNull();
  });

  it("finds wiki links outside inline code spans and supports piped aliases", () => {
    const links = findWikiLinksInLine(
      "Open [[Project Plan|Plan]] and ignore `[[Code]]` plus [[Roadmap]]",
      10,
    );
    expect(links).toEqual([
      { from: 15, to: 36, title: "Project Plan", label: "Plan" },
      { from: 64, to: 75, title: "Roadmap", label: "Roadmap" },
    ]);
    expect(parseWikiLinkParts("Target Note|Custom")).toEqual({
      target: "Target Note",
      label: "Custom",
    });
    expect(parseWikiLinkParts("Solo Note")).toEqual({
      target: "Solo Note",
      label: "Solo Note",
    });
  });

  it("toggles task checkboxes cleanly", () => {
    expect(toggleTaskCheckboxInLine("- [ ] Buy milk")).toBe("- [x] Buy milk");
    expect(toggleTaskCheckboxInLine("- [x] Done")).toBe("- [ ] Done");
    expect(toggleTaskCheckboxInLine("  * [X] Nested")).toBe("  * [ ] Nested");
    expect(toggleTaskCheckboxInLine("- Regular bullet")).toBeNull();
  });

  it("parses GFM table blocks and tolerates mismatched separator columns", () => {
    const parsed = parseGfmTable(
      "| Col A | Col B |\n| --- | --- |\n| 1 | 2 |\n| 3 | 4 |",
    );
    expect(parsed).toEqual({
      headers: ["Col A", "Col B"],
      rows: [
        ["1", "2"],
        ["3", "4"],
      ],
    });

    const mismatched = parseGfmTable(
      "| Konsep | Deskripsi singkat |\n| --- | --- | --- |\n| DDD | Model bisnis |",
    );
    expect(mismatched).toEqual({
      headers: ["Konsep", "Deskripsi singkat"],
      rows: [["DDD", "Model bisnis"]],
    });

    expect(parseGfmTable("Not a table")).toBeNull();
  });

  it("finds table blocks outside fenced code blocks", () => {
    const md = [
      "# Title",
      "| Konsep | Deskripsi |",
      "| ------ | --------- |",
      "| OOP | Objek |",
      "",
      "```md",
      "| Not | A Table |",
      "| --- | ------- |",
      "| x | y |",
      "```",
    ].join("\n");
    const tables = findTableBlocks(md);
    expect(tables).toHaveLength(1);
    expect(tables[0].raw).toContain("Konsep");
  });

  it("finds collapsible details blocks with cleaned summary text", () => {
    const text =
      "Intro\n<details>\n<summary>## More details</summary>\n\nHidden body\n</details>\nOutro";
    const blocks = findDetailsBlocks(text);
    expect(blocks).toHaveLength(1);
    expect(blocks[0].summary).toBe("More details");
    expect(blocks[0].body).toBe("Hidden body");
  });
});
