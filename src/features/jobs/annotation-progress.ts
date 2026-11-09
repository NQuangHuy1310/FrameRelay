import { normalizeRanges, type FrameRange } from "./ranges";

export function subtractRanges(source: FrameRange[], removed: FrameRange[]) {
  let result = normalizeRanges(source);
  for (const cut of normalizeRanges(removed)) {
    result = result.flatMap((range) => {
      if (cut.end < range.start || cut.start > range.end) return [range];
      const parts: FrameRange[] = [];
      if (cut.start > range.start)
        parts.push({ start: range.start, end: cut.start - 1 });
      if (cut.end < range.end)
        parts.push({ start: cut.end + 1, end: range.end });
      return parts;
    });
  }
  return result;
}

export function annotationAt(
  track: { readyRanges?: FrameRange[]; sentRanges?: FrameRange[] },
  frame: number,
): "draft" | "done" | "submitted" {
  const includes = (ranges: FrameRange[] = []) =>
    ranges.some((range) => range.start <= frame && frame <= range.end);
  return includes(track.sentRanges)
    ? "submitted"
    : includes(track.readyRanges)
      ? "done"
      : "draft";
}

export function countRangeFrames(ranges: FrameRange[]) {
  return normalizeRanges(ranges).reduce(
    (sum, range) => sum + range.end - range.start + 1,
    0,
  );
}
