"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { TaskList } from "@/types/taskry";

interface ListManagerDialogProps {
  open: boolean;
  lists: TaskList[];
  onClose: () => void;
  onCreateList: (input: { name: string; color: string }) => void;
  onDeleteList: (listId: string) => void;
}

const DEFAULT_COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#ec4899",
];

/** Dialog to create and delete custom Taskry task lists. */
export function ListManagerDialog({
  open,
  lists,
  onClose,
  onCreateList,
  onDeleteList,
}: ListManagerDialogProps) {
  const [name, setName] = useState("");
  const [color, setColor] = useState(DEFAULT_COLORS[0]);

  const handleCreate = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    onCreateList({ name: name.trim(), color });
    setName("");
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Manage Custom Lists"
      description="Create or remove lists. Deleting a list unassigns its tasks."
    >
      <div className="space-y-4">
        <form onSubmit={handleCreate} className="flex items-center gap-2">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New list name (e.g., University)"
          />
          <input
            type="color"
            aria-label="List color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-9 w-10 shrink-0 cursor-pointer rounded-md border border-input bg-background p-1"
          />
          <Button type="submit">
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </form>

        <div className="space-y-2">
          {lists.length === 0 ? (
            <p className="py-4 text-center text-xs text-muted-foreground">
              No custom lists created yet.
            </p>
          ) : (
            lists.map((list) => (
              <div
                key={list.id}
                className="flex items-center justify-between rounded-md border border-border px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: list.color }}
                  />
                  <span className="text-sm font-medium">{list.name}</span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete list ${list.name}`}
                  onClick={() => onDeleteList(list.id)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))
          )}
        </div>
      </div>
    </Dialog>
  );
}
