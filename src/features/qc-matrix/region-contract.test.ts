import { describe, expect, it } from "vitest";
import { parseRegionResponse, regionQuerySchema } from "./region-contract";
import {
  createFixture,
  createRows,
  defaultScale,
  initialQuery,
} from "./prototype/fixture";

describe("Matrix region trust boundary", () => {
  it("accepts inclusive bounds and rejects reversed, oversized or unknown input", () => {
    expect(
      regionQuerySchema.parse({ ...initialQuery, startFrame: 20, endFrame: 40 })
        .endFrame,
    ).toBe(40);
    for (const extra of [
      { startFrame: -1 },
      { endFrame: 200 },
      { endFrame: -1 },
      { trackLimit: 51 },
      { trackLimit: 0 },
      { extra: true },
      { startFrame: 100 },
    ]) {
      expect(
        regionQuerySchema.safeParse({ ...initialQuery, ...extra }).success,
      ).toBe(false);
    }
  });
  it("distinguishes absent, pending, reviewed clear and multiple errors", () => {
    const region = createFixture(initialQuery, defaultScale);
    const rows = createRows(region, new Map());
    expect(rows[2].cells["0"]).toBeUndefined();
    expect(rows[0].cells["1"]).toEqual({ review: "pending", errorCodes: [] });
    expect(rows[0].cells["0"]).toEqual({ review: "reviewed", errorCodes: [] });
    expect(rows[0].cells["5"]?.errorCodes).toEqual(["P", "T"]);
  });
  it("bounds data by the requested window independently of total dataset", () => {
    const small = createFixture(initialQuery, defaultScale);
    const large = createFixture(initialQuery, {
      totalTracks: 2000,
      totalFrames: 100000,
    });
    expect(large).toEqual(small);
    expect(small.tracks).toHaveLength(50);
    expect(
      createFixture({ ...initialQuery, endFrame: 199 }, defaultScale).cells
        .length,
    ).toBeLessThanOrEqual(2000);
  });
  it("paginates tracks without overlap and handles last/empty frame regions", () => {
    const first = createFixture(initialQuery, {
      totalTracks: 51,
      totalFrames: 100,
    });
    const last = createFixture(
      { ...initialQuery, afterTrackId: first.nextTrackId! },
      { totalTracks: 51, totalFrames: 100 },
    );
    expect(last.tracks.map((track) => track.id)).toEqual(["track-000051"]);
    expect(last.nextTrackId).toBeNull();
    const empty = createFixture(
      { ...initialQuery, afterTrackId: "track-000051" },
      { totalTracks: 51, totalFrames: 100 },
    );
    expect(empty.tracks).toEqual([]);
    expect(
      createFixture(
        { ...initialQuery, startFrame: 100, endFrame: 199 },
        defaultScale,
      ).cells.every((cell) => cell.frame >= 100),
    ).toBe(true);
    expect(
      createFixture(
        { ...initialQuery, startFrame: 10000, endFrame: 10099 },
        defaultScale,
      ).tracks.every((track) => track.ranges.length === 0),
    ).toBe(true);
  });
  it("rejects duplicate, out-of-range, unsorted and inconsistent payloads", () => {
    const fixture = () =>
      structuredClone(createFixture(initialQuery, defaultScale));
    const duplicate = fixture();
    duplicate.cells.push(duplicate.cells[0]);
    const outside = fixture();
    outside.cells[0].frame = 200;
    const pending = fixture();
    pending.cells[0].result = { review: "pending", errorCodes: ["P"] };
    const repeatedCode = fixture();
    repeatedCode.cells[0].result.errorCodes = ["P", "P"];
    const order = fixture();
    order.tracks.reverse();
    const ranges = fixture();
    ranges.tracks[0].ranges.push({ start: 0, end: 1 });
    const cursor = fixture();
    cursor.nextTrackId = "other";
    const tooMany = fixture();
    tooMany.query.trackLimit = 1;
    for (const input of [
      duplicate,
      outside,
      pending,
      repeatedCode,
      order,
      ranges,
      cursor,
      tooMany,
    ]) {
      expect(() => parseRegionResponse(input)).toThrow();
    }
    expect(() =>
      parseRegionResponse({ padding: "x".repeat(2 * 1024 * 1024) }),
    ).toThrow("Payload");
  });
});
