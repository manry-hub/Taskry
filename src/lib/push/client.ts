/** Converts a URL-safe base64 VAPID public key into a Uint8Array for PushManager. */
export function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export interface ServerPushConfig {
  configured: boolean;
  publicKey: string | null;
  subscribedCount: number;
}

export function isPushManagerSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

/** Fetches server Web Push readiness and public VAPID key. */
export async function fetchServerPushConfig(): Promise<ServerPushConfig> {
  const res = await fetch("/api/push/subscribe", { cache: "no-store" });
  if (!res.ok) {
    throw new Error("Failed to check Web Push status.");
  }
  return (await res.json()) as ServerPushConfig;
}

/** Returns the active PushSubscription on this device, if any. */
export async function getCurrentPushSubscription(): Promise<PushSubscription | null> {
  if (!isPushManagerSupported()) return null;
  const registration = await navigator.serviceWorker.getRegistration();
  if (!registration) return null;
  return registration.pushManager.getSubscription();
}

/** Subscribes this browser/device to Web Push and stores it on the server. */
export async function subscribeDeviceToPush(
  publicKey: string,
): Promise<PushSubscription> {
  if (!isPushManagerSupported()) {
    throw new Error("Web Push is not supported in this browser.");
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error("Notification permission was not granted.");
  }

  const registration = await navigator.serviceWorker.ready;
  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });
  }

  const json = subscription.toJSON();
  const timezone =
    Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

  const res = await fetch("/api/push/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      endpoint: json.endpoint,
      keys: json.keys,
      timezone,
    }),
  });

  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || "Failed to save push subscription.");
  }

  return subscription;
}

/** Unsubscribes this device from Web Push locally and on the server. */
export async function unsubscribeDeviceFromPush(): Promise<void> {
  const subscription = await getCurrentPushSubscription();
  if (!subscription) return;

  const endpoint = subscription.endpoint;
  await fetch("/api/push/subscribe", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ endpoint }),
  }).catch(() => {});

  await subscription.unsubscribe().catch(() => {});
}

/** Sends a test Web Push notification to the current device subscription. */
export async function sendTestPushToDevice(): Promise<{
  sent: number;
  failed: number;
  removed: number;
}> {
  const subscription = await getCurrentPushSubscription();
  const res = await fetch("/api/push/test", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(
      subscription ? { endpoint: subscription.endpoint } : {},
    ),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || "Failed to send test push.");
  }
  return (await res.json()) as {
    sent: number;
    failed: number;
    removed: number;
  };
}
