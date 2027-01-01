import { describe, expect, it } from "vitest";

import { axisTop, buildStats, percent, type StatRow, statsPeriod } from "./stats";

const row = (overrides: Partial<StatRow>): StatRow => ({
  date: "2026-12-01",
  status: "completed",
  serviceName: "Kalıcı oje",
  customerPhone: "+905320001001",
  source: "online",
  ...overrides,
});

describe("statsPeriod (REQ-033)", () => {
  it("covers eight whole weeks before the current one, across a new year", () => {
    const period = statsPeriod("2027-01-01"); // Friday
    expect(period).toMatchObject({ from: "2026-11-02", to: "2026-12-27" });
    expect(period.weeks).toHaveLength(8);
    expect(period.weeks.at(-1)).toBe("2026-12-21");
  });

  it("starts a new period on Monday, not on Sunday", () => {
    expect(statsPeriod("2027-01-03").to).toBe("2026-12-27"); // Sunday
    expect(statsPeriod("2027-01-04").to).toBe("2027-01-03"); // Monday
  });
});

describe("buildStats (REQ-033)", () => {
  const weeks = ["2026-11-30", "2026-12-07"];

  it("splits weeks, statuses, weekdays and customers", () => {
    const stats = buildStats(
      [
        row({ date: "2026-12-01" }),
        row({ date: "2026-12-06", customerPhone: "+905320001002", source: "admin" }),
        row({ date: "2026-12-08" }),
        row({ date: "2026-12-09", status: "no_show" }),
        row({ date: "2026-12-09", status: "cancelled" }),
      ],
      weeks,
    );
    expect(stats.perWeek).toEqual([
      { start: "2026-11-30", end: "2026-12-06", completed: 2, missed: 0 },
      { start: "2026-12-07", end: "2026-12-13", completed: 1, missed: 2 },
    ]);
    expect(stats.weekdays).toEqual([0, 2, 0, 0, 0, 0, 1]);
    expect(stats).toMatchObject({
      total: 5,
      attendance: 75,
      online: 80,
      customers: 2,
      returning: 1,
    });
  });

  it("folds the tail of the services into one row, but never a single one", () => {
    const named = (count: number) =>
      Array.from({ length: count }, (_, index) => row({ serviceName: `Hizmet ${String(index)}` }));
    expect(buildStats(named(7), weeks).services).toHaveLength(7);
    const folded = buildStats(named(9), weeks).services;
    expect(folded).toHaveLength(7);
    expect(folded.at(-1)).toEqual({ label: "Diğer 3 hizmet", value: 3 });
  });

  it("has an answer for an empty period", () => {
    expect(buildStats([], weeks)).toMatchObject({ total: 0, attendance: null, services: [] });
    expect(percent(0, 0)).toBeNull();
  });

  it("rounds the axis up to a clean number", () => {
    expect([0, 3, 10, 11, 52].map((max) => axisTop([max]))).toEqual([2, 4, 10, 20, 60]);
  });
});
