import { describe, expect, it } from "vitest";
import {
  countRangeFrames,
  subtractRanges,
  annotationAt,
} from "./annotation-progress";

describe("sparse annotation progress", () => {
  it("counts alternating frames without counting gaps", () => {
    expect(
      countRangeFrames([
        { start: 0, end: 0 },
        { start: 2, end: 2 },
        { start: 4, end: 4 },
      ]),
    ).toBe(3);
    expect(annotationAt({ readyRanges: [{ start: 2, end: 2 }] }, 1)).toBe(
      "draft",
    );
  });
  it("does not double count overlapping ranges or expand large bounds", () => {
    expect(
      countRangeFrames([
        { start: 0, end: 3 },
        { start: 2, end: 8 },
      ]),
    ).toBe(9);
    expect(countRangeFrames([{ start: 0, end: 2147483647 }])).toBe(2147483648);
  });
  it("undoes one frame while preserving adjacent and sent frames", () => {
    expect(
      subtractRanges([{ start: 0, end: 4 }], [{ start: 2, end: 2 }]),
    ).toEqual([
      { start: 0, end: 1 },
      { start: 3, end: 4 },
    ]);
    expect(
      annotationAt({ readyRanges: [], sentRanges: [{ start: 2, end: 2 }] }, 2),
    ).toBe("submitted");
  });
});
