"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Copy,
  ExternalLink,
  Eye,
  FileText,
  Link2,
  Loader2,
  Pencil,
  RefreshCw,
  Shapes,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { buildPublicShareUrl } from "@/components/share/share-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ActiveShareItem, ShareAccess } from "@/types/share";

/** Settings section listing all active public share links across Canvases and Notes. */
export function SharedLinksSection() {
  const [shares, setShares] = useState<ActiveShareItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadShares = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/shares", { cache: "no-store" });
      if (!response.ok) {
        throw new Error("Failed to load active share links.");
      }
      const data = (await response.json()) as { shares: ActiveShareItem[] };
      setShares(data.shares);
    } catch {
      toast.error("Could not load shared links.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const response = await fetch("/api/shares", { cache: "no-store" });
        if (!response.ok) {
          throw new Error("Failed to load active share links.");
        }
        const data = (await response.json()) as { shares: ActiveShareItem[] };
        if (!cancelled) {
          setShares(data.shares);
        }
      } catch {
        if (!cancelled) {
          toast.error("Could not load shared links.");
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
  }, []);

  const handleCopy = async (item: ActiveShareItem) => {
    const url = buildPublicShareUrl(item.resourceType, item.token);
    try {
      await navigator.clipboard.writeText(url);
      toast.success(`Copied link for "${item.resourceTitle}".`);
    } catch {
      toast.error("Could not copy link.");
    }
  };

  const handleUpdateAccess = async (
    item: ActiveShareItem,
    access: ShareAccess,
    regenerate = false,
  ) => {
    setBusyId(item.id);
    try {
      const response = await fetch("/api/shares", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resourceType: item.resourceType,
          resourceId: item.resourceId,
          access,
          regenerate,
        }),
      });
      if (!response.ok) {
        const err = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(err?.error || "Failed to update share link.");
      }
      const data = (await response.json()) as { share: ActiveShareItem };
      setShares((prev) =>
        prev.map((row) => (row.id === item.id ? data.share : row)),
      );
      toast.success(
        regenerate
          ? "Generated a new link. Previous link is now revoked."
          : `Access updated to ${access === "edit" ? "Edit" : "View only"}.`,
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update share link.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleRevoke = async (item: ActiveShareItem) => {
    setBusyId(item.id);
    try {
      const response = await fetch(
        `/api/shares/${encodeURIComponent(item.id)}`,
        { method: "DELETE" },
      );
      if (!response.ok) {
        throw new Error("Failed to revoke share link.");
      }
      setShares((prev) => prev.filter((row) => row.id !== item.id));
      toast.success(`Revoked public link for "${item.resourceTitle}".`);
    } catch {
      toast.error("Could not revoke share link.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="space-y-3 rounded-lg border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold">Shared Links</h3>
            {!loading ? (
              <Badge variant="muted" className="tabular-nums text-[10px]">
                {shares.length} active
              </Badge>
            ) : null}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Manage public links currently active for your canvases and notes.
            Revoking a link disables public access immediately.
          </p>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => void loadShares()}
          disabled={loading}
          className="h-7 shrink-0 gap-1 px-2 text-xs"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-4 text-xs text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading active links...
        </div>
      ) : shares.length === 0 ? (
        <div className="flex items-center gap-2.5 rounded-md border border-dashed border-border bg-muted/20 px-3.5 py-4 text-xs text-muted-foreground">
          <Link2 className="h-4 w-4 shrink-0" />
          <span>
            No active shared links. Share any canvas or note from its toolbar.
          </span>
        </div>
      ) : (
        <ul className="divide-y divide-border rounded-md border border-border">
          {shares.map((item) => {
            const url = buildPublicShareUrl(item.resourceType, item.token);
            const isBusy = busyId === item.id;

            return (
              <li
                key={item.id}
                className="flex flex-col gap-2.5 p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                    {item.resourceType === "canvas" ? (
                      <Shapes className="h-3.5 w-3.5" />
                    ) : (
                      <FileText className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-sm font-medium text-foreground">
                        {item.resourceTitle}
                      </span>
                      <Badge variant="muted" className="text-[10px] capitalize">
                        {item.resourceType}
                      </Badge>
                      {!item.resourceExists ? (
                        <Badge variant="destructive" className="text-[10px]">
                          Missing item
                        </Badge>
                      ) : null}
                    </div>
                    <p className="truncate font-mono text-[11px] text-muted-foreground">
                      /share/{item.resourceType === "canvas" ? "canvas" : "notes"}/
                      {item.token.slice(0, 12)}…
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
                  <div className="flex items-center rounded-md border border-border bg-muted/30 p-0.5">
                    <button
                      type="button"
                      disabled={isBusy || !item.resourceExists}
                      onClick={() => void handleUpdateAccess(item, "view")}
                      title="Switch to View only"
                      className={`flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                        item.access === "view"
                          ? "bg-background text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Eye className="h-3 w-3" />
                      View
                    </button>
                    <button
                      type="button"
                      disabled={isBusy || !item.resourceExists}
                      onClick={() => void handleUpdateAccess(item, "edit")}
                      title="Switch to Can edit"
                      className={`flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                        item.access === "edit"
                          ? "bg-background text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={isBusy}
                    onClick={() => void handleCopy(item)}
                    title="Copy share link"
                    aria-label="Copy share link"
                    className="h-7 w-7"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>

                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open shared link"
                    aria-label="Open shared link"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={isBusy || !item.resourceExists}
                    onClick={() =>
                      void handleUpdateAccess(item, item.access, true)
                    }
                    title="Reset link token"
                    aria-label="Reset link token"
                    className="h-7 w-7"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={isBusy}
                    onClick={() => void handleRevoke(item)}
                    title="Revoke share link"
                    aria-label="Revoke share link"
                    className="h-7 w-7 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
