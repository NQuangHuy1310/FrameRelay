import { describe, expect, it } from "vitest";
import {
  demoGroups,
  getSubmissionDistribution,
  summarizeGroups,
} from "./overview-data";

describe("overview demo aggregation", () => {
  it("keeps headline totals consistent with every submission status", () => {
    expect(summarizeGroups(demoGroups)).toEqual({
      groups: 4,
      people: 24,
      jobs: 32,
      submissions: 160,
    });
    expect(
      getSubmissionDistribution(demoGroups).map(({ count }) => count),
    ).toEqual([44, 20, 96]);
  });

  it("recomputes counts within a selected group", () => {
    const selected = demoGroups.filter((group) => group.id === "south");
    expect(summarizeGroups(selected)).toEqual({
      groups: 1,
      people: 6,
      jobs: 9,
      submissions: 45,
    });
    expect(
      getSubmissionDistribution(selected).map(({ count }) => count),
    ).toEqual([12, 8, 25]);
  });

  it("handles an empty scope without retaining previous totals", () => {
    expect(summarizeGroups([])).toEqual({
      groups: 0,
      people: 0,
      jobs: 0,
      submissions: 0,
    });
    expect(
      getSubmissionDistribution([]).every(({ count }) => count === 0),
    ).toBe(true);
  });
});
