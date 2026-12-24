import type { CanvasRecord, CanvasSummary } from "@/types/canvas";

const DB_NAME = "taskry_canvas_db";
const DB_VERSION = 1;
const STORE_NAME = "canvases";

function openCanvasDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not available."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Failed to open canvas IndexedDB."));
  });
}

/** Reads all locally cached canvas summaries for instant/offline loading. */
export async function loadCachedCanvasSummaries(): Promise<CanvasSummary[]> {
  if (typeof indexedDB === "undefined") return [];
  try {
    const db = await openCanvasDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const records = (req.result as CanvasRecord[] | undefined) ?? [];
        resolve(
          records
            .map((r) => ({
              id: r.id,
              title: r.title,
              createdAt: r.createdAt,
              updatedAt: r.updatedAt,
            }))
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
        );
      };
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return [];
  }
}

/** Reads a single cached full canvas record from IndexedDB. */
export async function loadCachedCanvas(id: string): Promise<CanvasRecord | null> {
  if (typeof indexedDB === "undefined") return null;
  try {
    const db = await openCanvasDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve((req.result as CanvasRecord | undefined) ?? null);
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return null;
  }
}

/** Saves or updates a canvas record in IndexedDB. */
export async function saveCachedCanvas(record: CanvasRecord): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  try {
    const db = await openCanvasDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const req = tx.objectStore(STORE_NAME).put(record);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    // Ignore quota/storage errors so in-memory editing continues smoothly.
  }
}

/** Removes a cached canvas record from IndexedDB. */
export async function deleteCachedCanvas(id: string): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  try {
    const db = await openCanvasDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const req = tx.objectStore(STORE_NAME).delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    // Non-fatal
  }
}
