import { expect, it } from "vitest";
import { reviewTransition } from "./review-transition";
import { jobCellMutationSchema } from "./job-review-schemas";

const target = { trackId: crypto.randomUUID(), frame: 20, revision: 1 };
const annotator = { isAnnotator: true, isQc: false };
const qc = { isAnnotator: false, isQc: true };
const viewer = { isAnnotator: false, isQc: false };
const open = { errorCodes: ["K", "P"], resolution: "open" as const };

it("only allows the assigned roles and preserves error codes through correction and verification", () => {
  expect(
    reviewTransition(viewer, open, { ...target, action: "fix" }),
  ).toBeNull();
  expect(reviewTransition(qc, open, { ...target, action: "fix" })).toBeNull();
  expect(
    reviewTransition(annotator, open, {
      ...target,
      action: "review",
      errorCodes: [],
    }),
  ).toBeNull();
  const fixed = reviewTransition(annotator, open, { ...target, action: "fix" });
  expect(fixed).toEqual({ errorCodes: ["K", "P"], resolution: "fixed" });
  expect(open.resolution).toBe("open");
  expect(
    reviewTransition(annotator, fixed, { ...target, action: "verify" }),
  ).toBeNull();
  expect(reviewTransition(qc, fixed, { ...target, action: "verify" })).toEqual({
    ...fixed,
    resolution: "verified",
  });
  expect(
    reviewTransition(qc, open, { ...target, action: "verify" }),
  ).toBeNull();
  expect(
    reviewTransition(annotator, null, { ...target, action: "fix" }),
  ).toBeNull();
});

it("QC explicitly records clear cells and reopens corrected cells when errors change", () => {
  expect(
    reviewTransition(qc, null, { ...target, action: "review", errorCodes: [] }),
  ).toEqual({ errorCodes: [], resolution: "none" });
  expect(
    reviewTransition(
      qc,
      { ...open, resolution: "fixed" },
      { ...target, action: "review", errorCodes: ["P"] },
    ),
  ).toEqual({ errorCodes: ["P"], resolution: "open" });
});

it("rejects malformed operations, duplicate error codes and negative revisions", () => {
  for (const value of [
    { ...target, action: "review", errorCodes: ["S", "S"] },
    { ...target, action: "fix", errorCodes: [] },
    { ...target, action: "verify", revision: -1 },
    { ...target, action: "review", errorCodes: [], frame: 1.5 },
  ])
    expect(jobCellMutationSchema.safeParse(value).success).toBe(false);
});
