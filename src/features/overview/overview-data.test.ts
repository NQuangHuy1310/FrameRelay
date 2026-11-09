import { describe, expect, it } from "vitest";
import { demoGroups, getTaskDistribution, summarizeGroups } from "./overview-data";

describe("overview demo aggregation", () => {
  it("keeps headline totals consistent with every task status", () => {
    expect(summarizeGroups(demoGroups)).toEqual({ groups: 4, people: 24, jobs: 32, tasks: 160 });
    expect(getTaskDistribution(demoGroups).map(({ count }) => count)).toEqual([44, 20, 96]);
  });

  it("recomputes counts within a selected group", () => {
    const selected = demoGroups.filter((group) => group.id === "south");
    expect(summarizeGroups(selected)).toEqual({ groups: 1, people: 6, jobs: 9, tasks: 45 });
    expect(getTaskDistribution(selected).map(({ count }) => count)).toEqual([12, 8, 25]);
  });

  it("handles an empty scope without retaining previous totals", () => {
    expect(summarizeGroups([])).toEqual({ groups: 0, people: 0, jobs: 0, tasks: 0 });
    expect(getTaskDistribution([]).every(({ count }) => count === 0)).toBe(true);
  });
});
