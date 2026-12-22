import { expect, it } from "vitest";
import {
  normalizeItems,
  splitSubmissionItems,
  submissionInputSchema,
} from "./schemas";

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

it("splits waiting IDs into valid submissions without dropping any", () => {
  const items = (count: number, ranges: number) =>
    Array.from({ length: count }, () => ({
      trackId: crypto.randomUUID(),
      ranges: Array.from({ length: ranges }, (_, index) => ({
        start: index * 2,
        end: index * 2,
      })),
    }));
  const sizes = (input: ReturnType<typeof items>) => {
    const batches = splitSubmissionItems(input);
    expect(batches.flat()).toEqual(input);
    for (const batch of batches)
      expect(
        submissionInputSchema.safeParse({
          idempotencyKey: crypto.randomUUID(),
          items: batch,
        }).success,
      ).toBe(true);
    return batches.map((batch) => batch.length);
  };
  expect(sizes([])).toEqual([]);
  expect(sizes(items(101, 1))).toEqual([50, 50, 1]);
  expect(sizes(items(5, 100))).toEqual([2, 2, 1]);
  expect(sizes(items(2, 200))).toEqual([1, 1]);
});
