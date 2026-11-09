import { z } from "zod";

export const MATRIX_LIMITS = {
  frames: 200,
  tracks: 50,
  bytes: 2 * 1024 * 1024,
} as const;
const identifier = z.string().min(1).max(80);
const frame = z.number().int().min(0).max(2_147_483_647);
export const frameRangeSchema = z
  .object({ start: frame, end: frame })
  .strict()
  .refine((range) => range.end >= range.start, "Range phải đóng và tăng dần");
export const regionQuerySchema = z
  .object({
    jobId: identifier,
    startFrame: frame,
    endFrame: frame,
    trackLimit: z.number().int().min(1).max(MATRIX_LIMITS.tracks),
    afterTrackId: identifier.optional(),
  })
  .strict()
  .refine(
    (query) =>
      query.endFrame >= query.startFrame &&
      query.endFrame - query.startFrame < MATRIX_LIMITS.frames,
    "Cửa sổ vượt giới hạn",
  );
export const cellResultSchema = z
  .object({
    review: z.enum(["pending", "reviewed"]),
    errorCodes: z.array(identifier).max(32),
  })
  .strict()
  .refine(
    (cell) =>
      new Set(cell.errorCodes).size === cell.errorCodes.length &&
      (cell.review === "reviewed" || cell.errorCodes.length === 0),
    "Kết quả ô không hợp lệ",
  );
export const regionResponseSchema = z
  .object({
    query: regionQuerySchema,
    tracks: z
      .array(
        z
          .object({
            id: identifier,
            label: z.string().min(1).max(240),
            ranges: z.array(frameRangeSchema).max(200),
          })
          .strict(),
      )
      .max(MATRIX_LIMITS.tracks),
    cells: z
      .array(
        z
          .object({
            trackId: identifier,
            frame,
            result: cellResultSchema,
          })
          .strict(),
      )
      .max(MATRIX_LIMITS.frames * MATRIX_LIMITS.tracks),
    nextTrackId: identifier.nullable(),
  })
  .strict();
export type RegionQuery = z.infer<typeof regionQuerySchema>;
export type RegionResponse = z.infer<typeof regionResponseSchema>;
export type CellResult = z.infer<typeof cellResultSchema>;

export function parseRegionResponse(input: unknown): RegionResponse {
  if (
    new TextEncoder().encode(JSON.stringify(input)).byteLength >
    MATRIX_LIMITS.bytes
  ) {
    throw new Error("Payload vượt 2 MiB");
  }
  const region = regionResponseSchema.parse(input);
  const { query, tracks, cells } = region;
  const ids = tracks.map((track) => track.id);
  if (
    tracks.length > query.trackLimit ||
    new Set(ids).size !== ids.length ||
    ids.some(
      (id, index) => id <= (ids[index - 1] ?? query.afterTrackId ?? ""),
    ) ||
    (region.nextTrackId !== null && region.nextTrackId !== ids.at(-1))
  ) {
    throw new Error("Trang Track không hợp lệ");
  }
  const keys = new Set<string>();
  for (const track of tracks) {
    let previousEnd = query.startFrame - 1;
    for (const range of track.ranges) {
      if (
        range.start < query.startFrame ||
        range.end > query.endFrame ||
        range.start <= previousEnd
      ) {
        throw new Error("Phạm vi Track không hợp lệ");
      }
      previousEnd = range.end;
    }
  }
  for (const cell of cells) {
    const key = `${cell.trackId}:${cell.frame}`;
    const track = tracks.find((item) => item.id === cell.trackId);
    if (
      keys.has(key) ||
      !track?.ranges.some(
        (range) => cell.frame >= range.start && cell.frame <= range.end,
      )
    ) {
      throw new Error("Ô nằm ngoài vùng hoặc trùng lặp");
    }
    keys.add(key);
  }
  return region;
}
