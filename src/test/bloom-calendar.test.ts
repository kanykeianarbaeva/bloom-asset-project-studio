import { describe, expect, it } from "vitest";
import { monthCells, monthOf, monthTitle, shiftMonth } from "@/lib/calendar";

describe("Calendar", () => {
  it("starts weeks on Monday and fills them up", () => {
    const december = monthCells({ year: 2026, month: 11 });
    expect(december.slice(0, 3)).toEqual([null, "2026-12-01", "2026-12-02"]);
    expect(december.length).toBe(35);
    expect(december.filter(Boolean).length).toBe(31);
  });

  it("handles a Sunday start, six weeks and leap years", () => {
    const august = monthCells({ year: 2027, month: 7 });
    expect(august.indexOf("2027-08-01")).toBe(6);
    expect(august.length).toBe(42);
    expect(monthCells({ year: 2027, month: 1 }).length).toBe(28);
    expect(monthCells({ year: 2028, month: 1 }).filter(Boolean).length).toBe(29);
  });

  it("walks over the new year and names months", () => {
    expect(shiftMonth({ year: 2027, month: 0 }, -1)).toEqual({ year: 2026, month: 11 });
    expect(monthOf("2026-12-28")).toEqual({ year: 2026, month: 11 });
    expect(monthTitle({ year: 2026, month: 11 }, "ru")).toBe("Декабрь 2026");
    expect(monthTitle({ year: 2026, month: 11 }, "en")).toBe("December 2026");
  });
});
