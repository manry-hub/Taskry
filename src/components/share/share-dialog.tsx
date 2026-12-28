"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  Loader2,
  Lock,
  Pencil,
  RefreshCw,
  Share2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type {
  ActiveShareItem,
  ShareAccess,
  ShareResourceType,
} from "@/types/share";

interface ShareDialogProps {
  resourceType: ShareResourceType;
  resourceId: string;
  resourceTitle: string;
  compact?: boolean;
}

export function buildPublicShareUrl(
  resourceType: ShareResourceType,
  token: string,
): string {
  const segment = resourceType === "canvas" ? "canvas" : "notes";
  const path = `/share/${segment}/${token}`;
  if (typeof window === "undefined") return path;
  return `${window.location.origin}${path}`;
}

/**
 * Reusable Share popover/dialog for an individual Canvas or Note.
 * Lets the authenticated owner toggle `Private / Off`, `View only`, or `Can edit`,
 * copy the link, open it, or regenerate the token.
 */
export function ShareDialog({
  resourceType,
  resourceId,
  resourceTitle,
  compact = false,
}: ShareDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [share, setShare] = useState<ActiveShareItem | null>(null);
  const [copied, setCopied] = useState(false);

  const loadShareState = useCallback(async () => {
    const response = await fetch("/api/shares", { cache: "no-store" });
    if (!response.ok) return null;
    const data = (await response.json()) as { shares: ActiveShareItem[] };
    return (
      data.shares.find(
        (item) =>
          item.resourceType === resourceType && item.resourceId === resourceId,
      ) ?? null
    );
  }, [resourceId, resourceType]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void (async () => {
      try {
        const match = await loadShareState();
        if (!cancelled) {
          setShare(match);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, loadShareState]);

  const setAccessMode = async (
    mode: "off" | ShareAccess,
    options?: { regenerate?: boolean },
  ) => {
    setSaving(true);
    try {
      if (mode === "off") {
        if (!share) return;
        const response = await fetch(
          `/api/shares/${encodeURIComponent(share.id)}`,
          { method: "DELETE" },
        );
        if (!response.ok) {
          throw new Error("Failed to revoke share link.");
        }
        setShare(null);
        toast.success("Share link revoked. Access is now private.");
        return;
      }

      const response = await fetch("/api/shares", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resourceType,
          resourceId,
          access: mode,
          regenerate: options?.regenerate ?? false,
        }),
      });
      if (!response.ok) {
        const err = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(err?.error || "Failed to update share settings.");
      }

      const data = (await response.json()) as { share: ActiveShareItem };
      setShare(data.share);
      toast.success(
        options?.regenerate
          ? "New share link generated. Previous link is now invalid."
          : mode === "edit"
            ? "Public link enabled with Edit access."
            : "Public link enabled with View-only access.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Share update failed.",
      );
    } finally {
      setSaving(false);
    }
  };

  const shareUrl = share ? buildPublicShareUrl(resourceType, share.token) : "";

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("Share link copied.");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy link.");
    }
  };

  const currentMode: "off" | ShareAccess = share ? share.access : "off";

  return (
    <>
      <Button
        type="button"
        variant={share ? "secondary" : "ghost"}
        size="sm"
        title="Share public link"
        aria-label="Share public link"
        onClick={() => {
          setLoading(true);
          setOpen(true);
        }}
        className={cn(
          compact ? "h-6 gap-1 px-2 text-[11px]" : "h-7 gap-1 px-2 text-xs",
        )}
      >
        <Share2 className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} />
        <span className={compact ? undefined : "hidden sm:inline"}>Share</span>
      </Button>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={`Share ${resourceType === "canvas" ? "Canvas" : "Note"}`}
        description={`${resourceTitle || "Untitled"} — control public link access without exposing your workspace.`}
      >
        {loading ? (
          <div className="flex items-center justify-center py-6 text-xs text-muted-foreground">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Loading share settings...
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-1.5 rounded-md border border-border bg-muted/30 p-1">
              <button
                type="button"
                disabled={saving}
                onClick={() => void setAccessMode("off")}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded px-2 py-1.5 text-xs font-medium transition-colors",
                  currentMode === "off"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Lock className="h-3.5 w-3.5" />
                Private
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void setAccessMode("view")}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded px-2 py-1.5 text-xs font-medium transition-colors",
                  currentMode === "view"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Eye className="h-3.5 w-3.5" />
                View
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void setAccessMode("edit")}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded px-2 py-1.5 text-xs font-medium transition-colors",
                  currentMode === "edit"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
            </div>

            {share ? (
              <div className="space-y-2.5">
                <p className="text-xs text-muted-foreground">
                  {share.access === "edit"
                    ? "Anyone with this link can view and edit this item without signing in."
                    : "Anyone with this link can view this item (read-only) without signing in."}
                </p>

                <div className="flex items-center gap-1.5">
                  <Input
                    readOnly
                    value={shareUrl}
                    aria-label="Public share URL"
                    className="h-8 font-mono text-[11px]"
                    onFocus={(e) => e.currentTarget.select()}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void handleCopy()}
                    className="h-8 shrink-0 gap-1 px-2.5 text-xs"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copied ? "Copied" : "Copy"}
                  </Button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={saving}
                    onClick={() =>
                      void setAccessMode(share.access, { regenerate: true })
                    }
                    className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Reset link
                  </Button>

                  <a
                    href={shareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                  >
                    Open
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                This {resourceType} is private. Choose <strong>View</strong> or{" "}
                <strong>Edit</strong> to generate a shareable link.
              </p>
            )}
          </div>
        )}
      </Dialog>
    </>
  );
}
