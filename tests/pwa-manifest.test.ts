import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import manifest from "@/app/manifest";

describe("PWA manifest & icons", () => {
  it("provides required PNG 192x192 and 512x512 icons with separate any/maskable purposes", () => {
    const data = manifest();

    expect(data.start_url).toBe("/");
    expect(data.display).toBe("standalone");
    expect(Array.isArray(data.icons)).toBe(true);

    const icons = data.icons ?? [];
    const has192 = icons.some(
      (icon) =>
        icon.src === "/icons/icon-192.png" &&
        icon.sizes === "192x192" &&
        icon.type === "image/png" &&
        icon.purpose === "any",
    );
    const has512 = icons.some(
      (icon) =>
        icon.src === "/icons/icon-512.png" &&
        icon.sizes === "512x512" &&
        icon.type === "image/png" &&
        icon.purpose === "any",
    );
    const hasMaskable512 = icons.some(
      (icon) =>
        icon.src === "/icons/icon-maskable-512.png" &&
        icon.sizes === "512x512" &&
        icon.type === "image/png" &&
        icon.purpose === "maskable",
    );

    expect(has192).toBe(true);
    expect(has512).toBe(true);
    expect(hasMaskable512).toBe(true);
  });

  it("includes generated PNG icon assets in public/icons", () => {
    const publicIconsDir = resolve(process.cwd(), "public/icons");
    expect(existsSync(resolve(publicIconsDir, "icon-192.png"))).toBe(true);
    expect(existsSync(resolve(publicIconsDir, "icon-512.png"))).toBe(true);
    expect(existsSync(resolve(publicIconsDir, "icon-maskable-512.png"))).toBe(
      true,
    );
    expect(existsSync(resolve(publicIconsDir, "apple-touch-icon.png"))).toBe(
      true,
    );
  });
});
