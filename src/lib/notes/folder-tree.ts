import type { Note } from "@/types/taskry";

export interface NoteFolderNode {
  name: string;
  path: string;
  folders: NoteFolderNode[];
  notes: Note[];
}

/** Normalizes a slash-delimited folder path (e.g. " /Backend//Auth/ " -> "Backend/Auth"). */
export function normalizeFolderPath(
  raw: string | null | undefined,
): string | null {
  if (!raw) return null;
  const cleaned = raw
    .replace(/\\/g, "/")
    .split("/")
    .map((segment) => segment.trim())
    .filter(Boolean)
    .join("/");
  return cleaned || null;
}

/** Returns all unique normalized folder paths including ancestor folders. */
export function collectFolderPaths(
  notes: ReadonlyArray<Note>,
  extraFolders: ReadonlyArray<string> = [],
): string[] {
  const set = new Set<string>();

  const addWithAncestors = (raw: string | null | undefined) => {
    const normalized = normalizeFolderPath(raw);
    if (!normalized) return;
    const parts = normalized.split("/");
    for (let i = 1; i <= parts.length; i += 1) {
      set.add(parts.slice(0, i).join("/"));
    }
  };

  for (const note of notes) {
    addWithAncestors(note.folder);
  }
  for (const folder of extraFolders) {
    addWithAncestors(folder);
  }

  return [...set].sort((a, b) => a.localeCompare(b));
}

/** Computes a note's updated folder path when renaming oldPrefix -> newPrefix. */
export function renameFolderPath(
  currentFolder: string | null | undefined,
  oldPrefix: string,
  newPrefix: string,
): string | null {
  const current = normalizeFolderPath(currentFolder);
  const oldNorm = normalizeFolderPath(oldPrefix);
  const newNorm = normalizeFolderPath(newPrefix);
  if (!current || !oldNorm) return current;

  if (current === oldNorm) {
    return newNorm;
  }
  if (current.startsWith(`${oldNorm}/`)) {
    const suffix = current.slice(oldNorm.length + 1);
    return newNorm ? `${newNorm}/${suffix}` : suffix;
  }
  return current;
}

/** Returns true if folderPath equals targetPrefix or is nested inside it. */
export function isInFolderTree(
  folderPath: string | null | undefined,
  targetPrefix: string,
): boolean {
  const current = normalizeFolderPath(folderPath);
  const target = normalizeFolderPath(targetPrefix);
  if (!current || !target) return false;
  return current === target || current.startsWith(`${target}/`);
}

/** Builds a nested alphabetical folder tree with notes sorted by title. */
export function buildNoteFileTree(
  notes: ReadonlyArray<Note>,
  extraFolders: ReadonlyArray<string> = [],
): NoteFolderNode {
  const root: NoteFolderNode = {
    name: "",
    path: "",
    folders: [],
    notes: [],
  };

  const folderMap = new Map<string, NoteFolderNode>();
  folderMap.set("", root);

  const ensureFolder = (path: string): NoteFolderNode => {
    const existing = folderMap.get(path);
    if (existing) return existing;

    const parts = path.split("/");
    const name = parts[parts.length - 1];
    const parentPath = parts.slice(0, -1).join("/");
    const parent = ensureFolder(parentPath);

    const node: NoteFolderNode = {
      name,
      path,
      folders: [],
      notes: [],
    };
    parent.folders.push(node);
    folderMap.set(path, node);
    return node;
  };

  for (const folderPath of extraFolders) {
    const norm = normalizeFolderPath(folderPath);
    if (norm) ensureFolder(norm);
  }

  for (const note of notes) {
    const norm = normalizeFolderPath(note.folder);
    const target = norm ? ensureFolder(norm) : root;
    target.notes.push(note);
  }

  const sortNode = (node: NoteFolderNode) => {
    node.folders.sort((a, b) => a.name.localeCompare(b.name));
    node.notes.sort((a, b) =>
      (a.title || "Untitled Note").localeCompare(b.title || "Untitled Note"),
    );
    for (const child of node.folders) {
      sortNode(child);
    }
  };

  sortNode(root);
  return root;
}
