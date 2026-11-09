import { expect, it } from "vitest";
import { normalizeItems, submissionInputSchema } from "./schemas";

it("normalizes ranges for retry but rejects duplicate Track entries and unbounded requests", () => {
  const trackId = crypto.randomUUID();
  const item = {
    trackId,
    ranges: [
      { start: 30, end: 40 },
      { start: 20, end: 29 },
    ],
  };
  const input = { idempotencyKey: crypto.randomUUID(), items: [item] };
  expect(normalizeItems(submissionInputSchema.parse(input).items)).toEqual([
    { trackId, ranges: [{ start: 20, end: 40 }] },
  ]);
  expect(
    submissionInputSchema.safeParse({ ...input, items: [item, item] }).success,
  ).toBe(false);
  expect(submissionInputSchema.safeParse({ ...input, items: [] }).success).toBe(
    false,
  );
  expect(
    submissionInputSchema.safeParse({
      ...input,
      items: [{ ...item, ranges: [{ start: 3, end: 2 }] }],
    }).success,
  ).toBe(false);
});
