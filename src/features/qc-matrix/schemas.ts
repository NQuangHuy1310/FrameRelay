import { z } from "zod";
import {
  MATRIX_LIMITS,
  frameRangeSchema,
  cellResultSchema,
} from "./region-contract";

const frameQuery = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.coerce.number().int().min(0).max(2_147_483_647),
);
export const matrixQuerySchema = z
  .object({
    startFrame: frameQuery,
    endFrame: frameQuery,
    trackLimit: z.coerce
      .number()
      .int()
      .min(1)
      .max(MATRIX_LIMITS.tracks)
      .default(50),
    afterTrackId: z.uuid().toLowerCase().optional(),
  })
  .strict()
  .refine(
    (query) =>
      query.endFrame >= query.startFrame &&
      query.endFrame - query.startFrame < MATRIX_LIMITS.frames,
    "Cửa sổ frame không hợp lệ hoặc vượt giới hạn.",
  );
export type MatrixQuery = z.infer<typeof matrixQuerySchema>;

export const matrixResponseSchema = z
  .object({
    submissionId: z.uuid(),
    jobId: z.uuid(),
    query: matrixQuerySchema,
    tracks: z
      .array(
        z
          .object({
            id: z.uuid(),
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
            trackId: z.uuid(),
            frame: z.number().int().nonnegative(),
            result: cellResultSchema,
            resolution: z.enum(["none", "open", "fixed", "verified"]),
            revision: z.number().int().positive(),
          })
          .strict(),
      )
      .max(MATRIX_LIMITS.frames * MATRIX_LIMITS.tracks),
    nextTrackId: z.uuid().nullable(),
  })
  .strict();
