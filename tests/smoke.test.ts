import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils";

describe("Stage 1 smoke checks", () => {
  it("merges Tailwind classes via cn", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });
});
