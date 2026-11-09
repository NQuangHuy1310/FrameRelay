import { describe, expect, it } from "vitest";
import { matrixQuerySchema, matrixResponseSchema } from "./schemas";

describe("submission Matrix region boundary", () => {
  it("accepts closed windows and rejects unbounded or foreign input", () => {
    expect(
      matrixQuerySchema.parse({ startFrame: "20", endFrame: "219" }).trackLimit,
    ).toBe(50);
    for (const input of [
      { startFrame: 20, endFrame: 220 },
      { startFrame: 21, endFrame: 20 },
      { startFrame: -1, endFrame: 20 },
      { startFrame: 20, endFrame: 30, trackLimit: 51 },
      { startFrame: 20, endFrame: 30, afterTrackId: "foreign" },
      { startFrame: 20, endFrame: 30, userId: "spoofed" },
    ])
      expect(matrixQuerySchema.safeParse(input).success).toBe(false);
  });

  it("requires a revision while preserving error codes for fixed cells", () => {
    const id = "00000000-0000-4000-8000-000000000001";
    const response = {
      submissionId: id,
      jobId: id,
      query: { startFrame: 20, endFrame: 21 },
      tracks: [{ id, label: "5", ranges: [{ start: 20, end: 21 }] }],
      cells: [
        {
          trackId: id,
          frame: 20,
          result: { review: "reviewed", errorCodes: ["P"] },
          resolution: "fixed",
          revision: 2,
        },
      ],
      nextTrackId: null,
    };
    expect(
      matrixResponseSchema.parse(response).cells[0].result.errorCodes,
    ).toEqual(["P"]);
    response.cells[0].revision = 0;
    expect(matrixResponseSchema.safeParse(response).success).toBe(false);
  });
});
