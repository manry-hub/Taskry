import { describe, expect, it } from "vitest";
import {
  createEmptyCanvasScene,
  formatSceneSizeKb,
  shouldScheduleCanvasSave,
} from "@/lib/canvas/scene-helpers";
import {
  MAX_CANVAS_SCENE_BYTES,
  createCanvasSchema,
  estimateJsonByteLength,
  updateCanvasSchema,
} from "@/lib/validations/canvas";

describe("canvas scene helpers", () => {
  it("prevents phantom autosave on first empty load when Excalidraw seeds default background", () => {
    const check = shouldScheduleCanvasSave({
      nextVersion: 0,
      savedVersion: 0,
      nextBackground: "#ffffff",
      savedBackground: undefined,
      backgroundSeeded: false,
    });
    expect(check).toEqual({
      shouldSave: false,
      nextSavedBackground: "#ffffff",
    });
  });

  it("ignores selection moves when version and background are unchanged", () => {
    const check = shouldScheduleCanvasSave({
      nextVersion: 3,
      savedVersion: 3,
      nextBackground: "#1e1e1e",
      savedBackground: "#1e1e1e",
      backgroundSeeded: true,
    });
    expect(check.shouldSave).toBe(false);
  });

  it("schedules save when scene version or background color changes", () => {
    expect(
      shouldScheduleCanvasSave({
        nextVersion: 4,
        savedVersion: 3,
        nextBackground: "#ffffff",
        savedBackground: "#ffffff",
        backgroundSeeded: true,
      }).shouldSave,
    ).toBe(true);

    expect(
      shouldScheduleCanvasSave({
        nextVersion: 3,
        savedVersion: 3,
        nextBackground: "#121212",
        savedBackground: "#ffffff",
        backgroundSeeded: true,
      }).shouldSave,
    ).toBe(true);
  });

  it("creates empty scenes and estimates UTF-8 byte lengths", () => {
    const empty = createEmptyCanvasScene();
    expect(empty).toEqual({ elements: [], appState: {}, files: {} });
    expect(estimateJsonByteLength(JSON.stringify(empty))).toBeGreaterThan(0);
    expect(formatSceneSizeKb(2048)).toBe("2 KB");
    expect(MAX_CANVAS_SCENE_BYTES).toBe(5 * 1024 * 1024);
  });

  it("validates create and update canvas payloads", () => {
    expect(createCanvasSchema.parse({}).title).toBe("Untitled Canvas");
    expect(createCanvasSchema.parse({ title: "  System Map  " }).title).toBe(
      "System Map",
    );
    expect(() => updateCanvasSchema.parse({})).toThrow();
    expect(
      updateCanvasSchema.parse({ title: "Updated" }).title,
    ).toBe("Updated");
  });
});
