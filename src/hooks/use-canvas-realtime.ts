"use client";

import { createClient, type Client } from "@liveblocks/client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ELEMENT_BROADCAST_THROTTLE_MS,
  POINTER_BROADCAST_THROTTLE_MS,
  buildCanvasRoomId,
  collectNewBroadcastableFiles,
  getDevicePresenceIdentity,
  isRemoteRoomEvent,
  type CanvasPointerState,
  type CanvasPresence,
  type CanvasRoomEvent,
} from "@/lib/canvas/liveblocks-sync";

export type CanvasLiveStatus = "connecting" | "live" | "local";

type LiveblocksJsonObject = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
};

type TaskryPresence = CanvasPresence & LiveblocksJsonObject;
type TaskryRoomEvent = CanvasRoomEvent & LiveblocksJsonObject;
type TaskryClient = Client;
interface MinimalTaskryRoom {
  broadcastEvent: (event: TaskryRoomEvent) => void;
  updatePresence: (patch: Partial<TaskryPresence>) => void;
}

const cachedClients = new Map<string, TaskryClient>();
let liveblocksUnavailable = false;

function getLiveblocksClient(shareToken?: string): TaskryClient {
  const cacheKey = shareToken ?? "__owner__";
  const existing = cachedClients.get(cacheKey);
  if (existing) return existing;

  const client = createClient({
    throttle: POINTER_BROADCAST_THROTTLE_MS,
    authEndpoint: async (room) => {
      const payload = shareToken ? { room, shareToken } : { room };
      const response = await fetch("/api/liveblocks-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.status === 503) {
        liveblocksUnavailable = true;
        throw new Error("Liveblocks is not configured.");
      }

      if (!response.ok) {
        throw new Error(`Liveblocks auth failed (${response.status}).`);
      }

      return (await response.json()) as { token: string };
    },
  });

  cachedClients.set(cacheKey, client);
  return client;
}

export interface RemoteCollaboratorEntry {
  id: string;
  username: string;
  color: { background: string; stroke: string };
  pointer?: { x: number; y: number; tool: "pointer" | "laser" };
  button?: "up" | "down";
}

interface UseCanvasRealtimeOptions {
  canvasId: string;
  shareToken?: string;
  onRemoteElements: (elements: readonly Record<string, unknown>[]) => void;
  onRemoteFile: (fileId: string, file: Record<string, unknown>) => void;
  onRemoteSaved: (updatedAt: string) => void;
  onCollaboratorsChange: (collaborators: Map<string, RemoteCollaboratorEntry>) => void;
  onRejoin?: () => void;
}

/**
 * Connects an active Excalidraw canvas to a Liveblocks room for real-time element
 * sync, embedded file sharing, and live cursor/pointer presence.
 *
 * Automatically leaves the room when the tab is hidden or offline to conserve
 * the Liveblocks Free Tier 3,000 collaboration-minutes/month quota.
 */
export function useCanvasRealtime({
  canvasId,
  shareToken,
  onRemoteElements,
  onRemoteFile,
  onRemoteSaved,
  onCollaboratorsChange,
  onRejoin,
}: UseCanvasRealtimeOptions) {
  const [liveStatus, setLiveStatus] = useState<CanvasLiveStatus>("local");
  const [peerCount, setPeerCount] = useState(1);

  const identityRef = useRef(getDevicePresenceIdentity());
  const roomRef = useRef<MinimalTaskryRoom | null>(null);
  const sentFileIdsRef = useRef<Set<string>>(new Set());
  const lastElementBroadcastAtRef = useRef(0);
  const elementThrottleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingElementsRef = useRef<readonly Record<string, unknown>[] | null>(null);
  const lastPointerBroadcastAtRef = useRef(0);
  const hasJoinedOnceRef = useRef(false);

  const callbacksRef = useRef({
    onRemoteElements,
    onRemoteFile,
    onRemoteSaved,
    onCollaboratorsChange,
    onRejoin,
  });

  useEffect(() => {
    callbacksRef.current = {
      onRemoteElements,
      onRemoteFile,
      onRemoteSaved,
      onCollaboratorsChange,
      onRejoin,
    };
  }, [
    onRemoteElements,
    onRemoteFile,
    onRemoteSaved,
    onCollaboratorsChange,
    onRejoin,
  ]);

  // Reset tracked file IDs whenever the canvas ID changes.
  useEffect(() => {
    sentFileIdsRef.current = new Set();
    hasJoinedOnceRef.current = false;
  }, [canvasId]);

  const seedKnownFiles = useCallback((files: Record<string, unknown> | null | undefined) => {
    if (!files || typeof files !== "object") return;
    for (const fileId of Object.keys(files)) {
      sentFileIdsRef.current.add(fileId);
    }
  }, []);

  const flushElements = useCallback(() => {
    const room = roomRef.current;
    const elements = pendingElementsRef.current;
    if (!room || !elements) return;
    pendingElementsRef.current = null;
    lastElementBroadcastAtRef.current = Date.now();
    try {
      room.broadcastEvent({
        type: "SCENE_DELTA",
        clientId: identityRef.current.clientId,
        elements,
      });
    } catch {
      // Ignore broadcast errors when room is disconnecting.
    }
  }, []);

  const broadcastElements = useCallback(
    (elements: readonly Record<string, unknown>[]) => {
      if (!roomRef.current) return;
      pendingElementsRef.current = elements;
      const elapsed = Date.now() - lastElementBroadcastAtRef.current;

      if (elapsed >= ELEMENT_BROADCAST_THROTTLE_MS) {
        if (elementThrottleTimerRef.current) {
          clearTimeout(elementThrottleTimerRef.current);
          elementThrottleTimerRef.current = null;
        }
        flushElements();
        return;
      }

      if (!elementThrottleTimerRef.current) {
        elementThrottleTimerRef.current = setTimeout(() => {
          elementThrottleTimerRef.current = null;
          flushElements();
        }, ELEMENT_BROADCAST_THROTTLE_MS - elapsed);
      }
    },
    [flushElements],
  );

  const broadcastFiles = useCallback(
    (files: Record<string, unknown> | null | undefined) => {
      const room = roomRef.current;
      if (!room || !files) return;
      const newFiles = collectNewBroadcastableFiles(files, sentFileIdsRef.current);
      for (const { fileId, file } of newFiles) {
        try {
          room.broadcastEvent({
            type: "FILE_ADD",
            clientId: identityRef.current.clientId,
            fileId,
            file,
          });
        } catch {
          // Larger or failed broadcasts will still sync via PostgreSQL SCENE_SAVED.
        }
      }
    },
    [],
  );

  const broadcastPointer = useCallback(
    (pointer: CanvasPointerState | null, button: "up" | "down" = "up") => {
      const room = roomRef.current;
      if (!room) return;
      const now = Date.now();
      if (
        pointer !== null &&
        now - lastPointerBroadcastAtRef.current < POINTER_BROADCAST_THROTTLE_MS
      ) {
        return;
      }
      lastPointerBroadcastAtRef.current = now;
      try {
        room.updatePresence({ pointer, button });
      } catch {
        // Ignore transient presence errors.
      }
    },
    [],
  );

  const broadcastSaved = useCallback((updatedAt: string) => {
    const room = roomRef.current;
    if (!room) return;
    try {
      room.broadcastEvent({
        type: "SCENE_SAVED",
        clientId: identityRef.current.clientId,
        updatedAt,
      });
    } catch {
      // Non-fatal
    }
  }, []);

  useEffect(() => {
    if (liveblocksUnavailable) {
      return;
    }

    let leaveFn: (() => void) | null = null;
    let unsubStatus: (() => void) | null = null;
    let unsubOthers: (() => void) | null = null;
    let unsubEvent: (() => void) | null = null;
    let disposed = false;

    const disconnectRoom = () => {
      if (elementThrottleTimerRef.current) {
        clearTimeout(elementThrottleTimerRef.current);
        elementThrottleTimerRef.current = null;
      }
      pendingElementsRef.current = null;
      unsubStatus?.();
      unsubOthers?.();
      unsubEvent?.();
      unsubStatus = null;
      unsubOthers = null;
      unsubEvent = null;
      roomRef.current = null;
      if (leaveFn) {
        leaveFn();
        leaveFn = null;
      }
      callbacksRef.current.onCollaboratorsChange(new Map());
      if (!disposed) {
        setPeerCount(1);
        setLiveStatus("local");
      }
    };

    const connectRoom = () => {
      if (disposed || roomRef.current || liveblocksUnavailable) return;
      if (typeof document !== "undefined" && document.hidden) return;
      if (typeof navigator !== "undefined" && !navigator.onLine) return;

      setLiveStatus("connecting");
      const client = getLiveblocksClient(shareToken);
      const identity = identityRef.current;
      const roomId = buildCanvasRoomId(canvasId);

      const { room, leave } = client.enterRoom(roomId, {
        initialPresence: {
          clientId: identity.clientId,
          name: identity.name,
          color: identity.color,
          pointer: null,
          button: "up",
        },
      });

      roomRef.current = {
        broadcastEvent: (event) => room.broadcastEvent(event),
        updatePresence: (patch) => room.updatePresence(patch),
      };
      leaveFn = leave;

      const isRejoin = hasJoinedOnceRef.current;
      hasJoinedOnceRef.current = true;
      if (isRejoin) {
        callbacksRef.current.onRejoin?.();
      }

      unsubStatus = room.subscribe("status", (status) => {
        if (disposed) return;
        if (status === "connected") {
          setLiveStatus("live");
        } else if (status === "connecting" || status === "reconnecting") {
          setLiveStatus("connecting");
        } else {
          setLiveStatus("local");
        }
      });

      unsubOthers = room.subscribe("others", (others) => {
        if (disposed) return;
        const collaborators = new Map<string, RemoteCollaboratorEntry>();
        for (const other of others) {
          const presence = other.presence as Partial<CanvasPresence> | undefined;
          if (!presence || presence.clientId === identity.clientId) continue;
          const key = String(other.connectionId);
          collaborators.set(key, {
            id: presence.clientId || key,
            username: presence.name || "Other Device",
            color: {
              background: `${presence.color || "#0ea5e9"}33`,
              stroke: presence.color || "#0ea5e9",
            },
            pointer: presence.pointer ?? undefined,
            button: presence.button ?? "up",
          });
        }
        setPeerCount(collaborators.size + 1);
        callbacksRef.current.onCollaboratorsChange(collaborators);
      });

      unsubEvent = room.subscribe("event", ({ event }) => {
        const rawEvent: unknown = event;
        if (!isRemoteRoomEvent(rawEvent, identity.clientId)) return;
        if (rawEvent.type === "SCENE_DELTA") {
          callbacksRef.current.onRemoteElements(rawEvent.elements);
        } else if (rawEvent.type === "FILE_ADD") {
          sentFileIdsRef.current.add(rawEvent.fileId);
          callbacksRef.current.onRemoteFile(rawEvent.fileId, rawEvent.file);
        } else if (rawEvent.type === "SCENE_SAVED") {
          callbacksRef.current.onRemoteSaved(rawEvent.updatedAt);
        }
      });
    };

    const handleVisibilityOrNetwork = () => {
      if (document.hidden || (typeof navigator !== "undefined" && !navigator.onLine)) {
        disconnectRoom();
      } else {
        connectRoom();
      }
    };

    connectRoom();
    document.addEventListener("visibilitychange", handleVisibilityOrNetwork);
    window.addEventListener("online", handleVisibilityOrNetwork);
    window.addEventListener("offline", handleVisibilityOrNetwork);

    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", handleVisibilityOrNetwork);
      window.removeEventListener("online", handleVisibilityOrNetwork);
      window.removeEventListener("offline", handleVisibilityOrNetwork);
      disconnectRoom();
    };
  }, [canvasId, shareToken]);

  return {
    liveStatus,
    peerCount,
    seedKnownFiles,
    broadcastElements,
    broadcastFiles,
    broadcastPointer,
    broadcastSaved,
  };
}
