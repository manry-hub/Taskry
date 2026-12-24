import { describe, expect, it } from "vitest";
import {
  buildNoteFileTree,
  collectFolderPaths,
  isInFolderTree,
  normalizeFolderPath,
  renameFolderPath,
} from "@/lib/notes/folder-tree";
import type { Note } from "@/types/taskry";

function makeNote(id: string, title: string, folder?: string | null): Note {
  return {
    id,
    title,
    content: "",
    folder: folder ?? null,
    pinned: false,
    color: null,
    createdAt: "2026-12-24T00:00:00.000Z",
    updatedAt: "2026-12-24T00:00:00.000Z",
  };
}

describe("note folder tree helpers", () => {
  it("normalizes folder paths cleanly", () => {
    expect(normalizeFolderPath(" /Backend//Auth/ ")).toBe("Backend/Auth");
    expect(normalizeFolderPath("Dev\\Docker\\")).toBe("Dev/Docker");
    expect(normalizeFolderPath("   /  ")).toBeNull();
    expect(normalizeFolderPath(null)).toBeNull();
  });

  it("collects unique folder paths including ancestors", () => {
    const notes = [
      makeNote("1", "JWT", "Backend/Auth"),
      makeNote("2", "Root note", null),
    ];
    expect(collectFolderPaths(notes, ["DevOps/Docker"])).toEqual([
      "Backend",
      "Backend/Auth",
      "DevOps",
      "DevOps/Docker",
    ]);
  });

  it("renames folder prefixes including nested subfolders", () => {
    expect(renameFolderPath("Backend", "Backend", "Server")).toBe("Server");
    expect(renameFolderPath("Backend/Auth", "Backend", "Server")).toBe(
      "Server/Auth",
    );
    expect(renameFolderPath("Frontend", "Backend", "Server")).toBe("Frontend");
    expect(isInFolderTree("Backend/Auth", "Backend")).toBe(true);
    expect(isInFolderTree("Backend2", "Backend")).toBe(false);
  });

  it("builds a sorted nested folder tree with empty folders preserved", () => {
    const tree = buildNoteFileTree(
      [
        makeNote("1", "Zebra"),
        makeNote("2", "Alpha"),
        makeNote("3", "Postgres", "Backend/Database"),
        makeNote("4", "API", "Backend"),
      ],
      ["Notes/Empty"],
    );

    expect(tree.notes.map((n) => n.title)).toEqual(["Alpha", "Zebra"]);
    expect(tree.folders.map((f) => f.name)).toEqual(["Backend", "Notes"]);
    expect(tree.folders[0].notes.map((n) => n.title)).toEqual(["API"]);
    expect(tree.folders[0].folders[0].name).toBe("Database");
    expect(tree.folders[1].folders[0].name).toBe("Empty");
  });
});
