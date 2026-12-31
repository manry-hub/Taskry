"use client";

import { useEffect, useState } from "react";
import { BellOff, BellRing, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  fetchServerPushConfig,
  getCurrentPushSubscription,
  isPushManagerSupported,
  sendTestPushToDevice,
  subscribeDeviceToPush,
  unsubscribeDeviceFromPush,
  type ServerPushConfig,
} from "@/lib/push/client";

/** Settings row for enrolling this browser/PWA device in background Web Push alerts. */
export function PushNotificationsRow() {
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [config, setConfig] = useState<ServerPushConfig | null>(null);
  const [subscribed, setSubscribed] = useState(false);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const canPush = isPushManagerSupported();
      if (!cancelled) setSupported(canPush);

      try {
        const [serverCfg, currentSub] = await Promise.all([
          fetchServerPushConfig(),
          canPush ? getCurrentPushSubscription() : Promise.resolve(null),
        ]);
        if (!cancelled) {
          setConfig(serverCfg);
          setSubscribed(Boolean(currentSub));
        }
      } catch {
        if (!cancelled) {
          setConfig(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleEnable = async () => {
    if (!config?.publicKey) return;
    setBusy(true);
    try {
      await subscribeDeviceToPush(config.publicKey);
      setSubscribed(true);
      setConfig((prev) =>
        prev ? { ...prev, subscribedCount: prev.subscribedCount + 1 } : prev,
      );
      toast.success("Background Web Push enabled for this device.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to enable background push.",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDisable = async () => {
    setBusy(true);
    try {
      await unsubscribeDeviceFromPush();
      setSubscribed(false);
      setConfig((prev) =>
        prev
          ? { ...prev, subscribedCount: Math.max(0, prev.subscribedCount - 1) }
          : prev,
      );
      toast.success("Background Web Push disabled for this device.");
    } catch {
      toast.error("Failed to disable background push.");
    } finally {
      setBusy(false);
    }
  };

  const handleSendTest = async () => {
    setBusy(true);
    try {
      const result = await sendTestPushToDevice();
      if (result.sent > 0) {
        toast.success(`Test push sent (${result.sent} delivered).`);
      } else {
        toast.error("No active push subscriptions received the test alert.");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to send test push.",
      );
    } finally {
      setBusy(false);
    }
  };

  const statusText = loading
    ? "Checking status..."
    : !supported
      ? "Not supported on this browser"
      : !config?.configured
        ? "Server VAPID keys not configured"
        : subscribed
          ? `Active on this device (${config.subscribedCount} total)`
          : "Not subscribed on this device";

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">
          Background Web Push:{" "}
          <span className="font-normal text-muted-foreground">{statusText}</span>
        </p>
        <p className="text-xs text-muted-foreground">
          Delivers deadline and daily morning alerts even when Taskry is closed
          (requires VAPID keys and cron scheduler).
        </p>
      </div>

      <div className="flex items-center gap-2">
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        ) : !supported || !config?.configured ? null : subscribed ? (
          <>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => void handleSendTest()}
            >
              <Send className="h-3.5 w-3.5" />
              Test push
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => void handleDisable()}
            >
              <BellOff className="h-3.5 w-3.5" />
              Disable
            </Button>
          </>
        ) : (
          <Button
            type="button"
            size="sm"
            disabled={busy}
            onClick={() => void handleEnable()}
          >
            <BellRing className="h-3.5 w-3.5" />
            Enable background push
          </Button>
        )}
      </div>
    </div>
  );
}
