export const CANVAS_ROOM_PREFIX = "canvas:";
export const MAX_CANVAS_ROOM_ID_LENGTH = 160;
/**
 * Maximum serialized byte size for a single embedded image broadcast over Liveblocks.
 * Larger files still persist to PostgreSQL and sync via `SCENE_SAVED` refetch.
 */
export const MAX_BROADCAST_FILE_BYTES = 1024 * 1024;
export const ELEMENT_BROADCAST_THROTTLE_MS = 100;
export const POINTER_BROADCAST_THROTTLE_MS = 60;

const SAFE_CANVAS_ID_PATTERN = /^[A-Za-z0-9_-]{1,150}$/;

const CURSOR_PALETTE = [
  "#0ea5e9", // sky
  "#10b981", // emerald
  "#f59e0b", // amber
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#f97316", // orange
  "#14b8a6", // teal
  "#6366f1", // indigo
] as const;

export interface CanvasPointerState {
  x: number;
  y: number;
  tool: "pointer" | "laser";
}

export interface CanvasPresence {
  clientId: string;
  name: string;
  color: string;
  pointer: CanvasPointerState | null;
  button: "up" | "down";
}

export interface DevicePresenceIdentity {
  clientId: string;
  name: string;
  color: string;
}

export type CanvasRoomEvent =
  | {
      type: "SCENE_DELTA";
      clientId: string;
      elements: readonly Record<string, unknown>[];
    }
  | {
      type: "FILE_ADD";
      clientId: string;
      fileId: string;
      file: Record<string, unknown>;
    }
  | {
      type: "SCENE_SAVED";
      clientId: string;
      updatedAt: string;
    };

/** Builds the Liveblocks room ID for a given Taskry canvas ID. */
export function buildCanvasRoomId(canvasId: string): string {
  return `${CANVAS_ROOM_PREFIX}${canvasId}`;
}

/**
 * Validates that a requested Liveblocks room ID strictly targets a single
 * Taskry canvas room (`canvas:<safe-id>`) with no wildcards or path traversal.
 */
export function isValidCanvasRoomId(room: unknown): room is string {
  if (typeof room !== "string") return false;
  if (room.length === 0 || room.length > MAX_CANVAS_ROOM_ID_LENGTH) return false;
  if (!room.startsWith(CANVAS_ROOM_PREFIX)) return false;
  const canvasId = room.slice(CANVAS_ROOM_PREFIX.length);
  return SAFE_CANVAS_ID_PATTERN.test(canvasId);
}

/** Picks a deterministic cursor color from the palette based on a seed string. */
export function pickCursorColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return CURSOR_PALETTE[hash % CURSOR_PALETTE.length];
}

function detectDeviceLabel(): string {
  if (typeof navigator === "undefined") return "Device";
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod|android|mobile/.test(ua)) return "Mobile";
  return "Desktop";
}

function generateShortId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  }
  return Math.random().toString(36).slice(2, 10);
}

const IDENTITY_STORAGE_KEY = "taskry_canvas_presence_identity_v1";

/**
 * Returns a stable per-tab identity for Liveblocks presence/live cursors.
 * Stored in `sessionStorage` so two tabs on the same machine appear distinct.
 */
export function getDevicePresenceIdentity(): DevicePresenceIdentity {
  if (typeof window === "undefined") {
    return { clientId: "ssr", name: "Device", color: CURSOR_PALETTE[0] };
  }

  try {
    const raw = window.sessionStorage.getItem(IDENTITY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DevicePresenceIdentity>;
      if (
        typeof parsed.clientId === "string" &&
        parsed.clientId.length > 0 &&
        typeof parsed.name === "string" &&
        parsed.name.length > 0 &&
        typeof parsed.color === "string" &&
        parsed.color.length > 0
      ) {
        return {
          clientId: parsed.clientId,
          name: parsed.name,
          color: parsed.color,
        };
      }
    }
  } catch {
    // Ignore storage read errors and generate an ephemeral identity.
  }

  const clientId = generateShortId();
  const suffix = clientId.slice(0, 4).toUpperCase();
  const identity: DevicePresenceIdentity = {
    clientId,
    name: `${detectDeviceLabel()} · ${suffix}`,
    color: pickCursorColor(clientId),
  };

  try {
    window.sessionStorage.setItem(IDENTITY_STORAGE_KEY, JSON.stringify(identity));
  } catch {
    // Ignore storage write errors.
  }

  return identity;
}

/**
 * Returns true when an incoming remote room event originated from another client
 * and should be processed.
 */
export function isRemoteRoomEvent(
  event: unknown,
  selfClientId: string,
): event is CanvasRoomEvent {
  if (!event || typeof event !== "object") return false;
  const candidate = event as Partial<CanvasRoomEvent>;
  if (typeof candidate.clientId !== "string" || candidate.clientId === selfClientId) {
    return false;
  }
  return (
    candidate.type === "SCENE_DELTA" ||
    candidate.type === "FILE_ADD" ||
    candidate.type === "SCENE_SAVED"
  );
}

/**
 * Identifies newly added Excalidraw binary file entries that have not yet been
 * broadcast over Liveblocks and stay under `MAX_BROADCAST_FILE_BYTES`.
 */
export function collectNewBroadcastableFiles(
  files: Record<string, unknown> | null | undefined,
  alreadySeenIds: Set<string>,
): Array<{ fileId: string; file: Record<string, unknown> }> {
  if (!files || typeof files !== "object") return [];
  const encoder = new TextEncoder();
  const out: Array<{ fileId: string; file: Record<string, unknown> }> = [];

  for (const [fileId, value] of Object.entries(files)) {
    if (alreadySeenIds.has(fileId)) continue;
    alreadySeenIds.add(fileId);
    if (!value || typeof value !== "object") continue;

    try {
      const byteLength = encoder.encode(JSON.stringify(value)).byteLength;
      if (byteLength <= MAX_BROADCAST_FILE_BYTES) {
        out.push({ fileId, file: value as Record<string, unknown> });
      }
    } catch {
      // Skip non-serializable file entries.
    }
  }

  return out;
}
