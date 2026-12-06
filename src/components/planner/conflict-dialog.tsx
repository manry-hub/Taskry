"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import type { SyncConflict } from "@/lib/sync/engine";

interface ConflictDialogProps {
  conflict: SyncConflict | null;
  onResolve: (choice: "local" | "remote") => void;
}

/**
 * Resolution modal shown on HTTP 409 when the same task was modified both
 * locally and remotely, preventing silent data overwrites.
 */
export function ConflictDialog({ conflict, onResolve }: ConflictDialogProps) {
  if (!conflict) return null;

  const collidingTasks = conflict.conflictingTaskIds.map((id) => {
    const local = conflict.localDocument.tasks.find((t) => t.id === id);
    const remote = conflict.remoteDocument.tasks.find((t) => t.id === id);
    return {
      id,
      localTitle: local?.title ?? "(Deleted locally)",
      remoteTitle: remote?.title ?? "(Deleted remotely)",
    };
  });

  return (
    <Dialog
      open
      onClose={() => onResolve("remote")}
      title="Sync Conflict Detected (409)"
      description="Changes on another device modified the same task(s). Choose which version to keep."
    >
      <div className="space-y-4">
        <div className="flex items-start gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Non-conflicting tasks will be preserved automatically. Select how to
            resolve the colliding task(s) below:
          </span>
        </div>

        <div className="space-y-2">
          {collidingTasks.map((item) => (
            <div
              key={item.id}
              className="rounded-md border border-border p-2.5 text-xs"
            >
              <p>
                <span className="font-semibold">Local:</span> {item.localTitle}
              </p>
              <p className="mt-1 text-muted-foreground">
                <span className="font-semibold text-foreground">Remote:</span>{" "}
                {item.remoteTitle}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => onResolve("remote")}
          >
            Use Remote
          </Button>
          <Button type="button" onClick={() => onResolve("local")}>
            Keep Local
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
