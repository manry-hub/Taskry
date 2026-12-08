import { describe, expect, it } from "vitest";
import {
  clampPomodoroMinutes,
  formatCountdown,
  getNextPomodoroPhase,
  getPhaseDurationSeconds,
} from "@/lib/utils/pomodoro";
import { taskryDocumentSchema } from "@/lib/validations/taskry";

describe("Pomodoro helpers & schema compatibility", () => {
  it("hydrates legacy documents with default 25m focus and 5m break", () => {
    const legacyDoc = {
      schemaVersion: 1,
      metadata: {
        createdAt: "2026-12-06T00:00:00.000Z",
        updatedAt: "2026-12-06T00:00:00.000Z",
      },
      settings: { theme: "system", weekStartsOn: "monday", timeFormat: "24h" },
      lists: [],
      tasks: [],
    };

    const parsed = taskryDocumentSchema.parse(legacyDoc);
    expect(parsed.settings.pomodoroFocusMinutes).toBe(25);
    expect(parsed.settings.pomodoroBreakMinutes).toBe(5);
  });

  it("formats countdown seconds as MM:SS", () => {
    expect(formatCountdown(1500)).toBe("25:00");
    expect(formatCountdown(299)).toBe("04:59");
    expect(formatCountdown(0)).toBe("00:00");
    expect(formatCountdown(-5)).toBe("00:00");
  });

  it("computes phase duration seconds and clamps bounds", () => {
    expect(getPhaseDurationSeconds("focus", 25, 5)).toBe(1500);
    expect(getPhaseDurationSeconds("break", 25, 5)).toBe(300);
    expect(clampPomodoroMinutes(0, 1, 180)).toBe(1);
    expect(clampPomodoroMinutes(200, 1, 180)).toBe(180);
  });

  it("alternates focus and break phases", () => {
    expect(getNextPomodoroPhase("focus")).toBe("break");
    expect(getNextPomodoroPhase("break")).toBe("focus");
  });
});
