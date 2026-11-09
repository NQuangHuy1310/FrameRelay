import { expect, it } from "vitest";
import { containsRange, frameRangeSchema, normalizeRanges } from "./ranges";

it("merges overlapping/adjacent ranges without mutating or bridging gaps", () => {
  const input = [
    { start: 30, end: 40 },
    { start: 20, end: 25 },
    { start: 25, end: 29 },
    { start: 50, end: 60 },
  ];
  expect(normalizeRanges(input)).toEqual([
    { start: 20, end: 40 },
    { start: 50, end: 60 },
  ]);
  expect(input[0]).toEqual({ start: 30, end: 40 });
  expect(containsRange(normalizeRanges(input), { start: 20, end: 40 })).toBe(
    true,
  );
  expect(containsRange(normalizeRanges(input), { start: 40, end: 50 })).toBe(
    false,
  );
  expect(frameRangeSchema.safeParse({ start: 2, end: 1 }).success).toBe(false);
  expect(
    normalizeRanges([{ start: 2147483647, end: 2147483647 }]),
  ).toHaveLength(1);
});
