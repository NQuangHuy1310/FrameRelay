import { z } from "zod";

export const frameSchema = z.number().int().min(0).max(2147483647);
export const frameRangeSchema = z
  .object({ start: frameSchema, end: frameSchema })
  .strict()
  .refine(
    (range) => range.start <= range.end,
    "Frame cuối phải lớn hơn hoặc bằng frame đầu.",
  );
export type FrameRange = z.infer<typeof frameRangeSchema>;

export function normalizeRanges(input: FrameRange[]): FrameRange[] {
  const ranges = input
    .map((range) => ({ ...range }))
    .sort((a, b) => a.start - b.start || a.end - b.end);
  const result: FrameRange[] = [];
  for (const range of ranges) {
    const previous = result.at(-1);
    if (previous && range.start <= previous.end + 1)
      previous.end = Math.max(previous.end, range.end);
    else result.push(range);
  }
  return result;
}

export function containsRange(ranges: FrameRange[], target: FrameRange) {
  return ranges.some(
    (range) => range.start <= target.start && range.end >= target.end,
  );
}
