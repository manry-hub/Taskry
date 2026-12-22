import { describe, expect, it } from "vitest";
import { getNextOccurrenceDate } from "@/lib/utils/recurrence";
import { recurringRuleSchema } from "@/lib/validations/taskry";

describe("Weekends (Sat-Sun) recurrence", () => {
  it("accepts weekends in recurringRuleSchema", () => {
    const parsed = recurringRuleSchema.parse({
      frequency: "weekends",
      interval: 1,
    });
    expect(parsed.frequency).toBe("weekends");
  });

  it("advances across Saturday and Sunday and skips weekdays", () => {
    // 2026-12-23 is Wednesday -> next weekend day is Saturday 2026-12-26
    expect(
      getNextOccurrenceDate("2026-12-23", { frequency: "weekends", interval: 1 }),
    ).toBe("2026-12-26");

    // 2026-12-26 is Saturday -> Sunday 2026-12-27
    expect(
      getNextOccurrenceDate("2026-12-26", { frequency: "weekends", interval: 1 }),
    ).toBe("2026-12-27");

    // 2026-12-27 is Sunday -> next Saturday 2027-01-02
    expect(
      getNextOccurrenceDate("2026-12-27", { frequency: "weekends", interval: 1 }),
    ).toBe("2027-01-02");
  });

  it("respects endDate when next weekend falls after endDate", () => {
    expect(
      getNextOccurrenceDate("2026-12-27", {
        frequency: "weekends",
        interval: 1,
        endDate: "2026-12-31",
      }),
    ).toBeNull();
  });
});
