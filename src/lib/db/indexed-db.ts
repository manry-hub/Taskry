import type { TaskryDocument } from "@/types/taskry";

const DB_NAME = "taskry_offline_db";
const DB_VERSION = 1;
const STORE_NAME = "sync_state";
const RECORD_KEY = "primary";

export interface LocalSyncState {
  cachedDocument: TaskryDocument | null;
  lastKnownSha: string | null;
  hasPendingChanges: boolean;
  pendingUpdatedAt: string | null;
}

const EMPTY_LOCAL_STATE: LocalSyncState = {
  cachedDocument: null,
  lastKnownSha: null,
  hasPendingChanges: false,
  pendingUpdatedAt: null,
};

function openTaskryDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not available in this environment."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Failed to open IndexedDB."));
  });
}

/** Loads cached document, last known SHA, and pending status from IndexedDB. */
export async function loadLocalSyncState(): Promise<LocalSyncState> {
  if (typeof indexedDB === "undefined") {
    return EMPTY_LOCAL_STATE;
  }

  try {
    const db = await openTaskryDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const request = store.get(RECORD_KEY);

      request.onsuccess = () => {
        const result = request.result as LocalSyncState | undefined;
        resolve(result ?? EMPTY_LOCAL_STATE);
      };
      request.onerror = () =>
        reject(request.error ?? new Error("Failed to read IndexedDB state."));
      tx.oncomplete = () => db.close();
    });
  } catch {
    return EMPTY_LOCAL_STATE;
  }
}

/** Persists the current document cache and pending sync metadata to IndexedDB. */
export async function saveLocalSyncState(
  state: LocalSyncState,
): Promise<void> {
  if (typeof indexedDB === "undefined") {
    return;
  }

  const db = await openTaskryDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const request = store.put(state, RECORD_KEY);

    request.onsuccess = () => resolve();
    request.onerror = () =>
      reject(request.error ?? new Error("Failed to save IndexedDB state."));
    tx.oncomplete = () => db.close();
  });
}

/** Clears local IndexedDB sync state. */
export async function clearLocalSyncState(): Promise<void> {
  if (typeof indexedDB === "undefined") {
    return;
  }

  const db = await openTaskryDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const request = store.delete(RECORD_KEY);

    request.onsuccess = () => resolve();
    request.onerror = () =>
      reject(request.error ?? new Error("Failed to clear IndexedDB state."));
    tx.oncomplete = () => db.close();
  });
}
