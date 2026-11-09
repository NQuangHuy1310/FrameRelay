import { z } from "zod";
import { frameRangeSchema } from "./ranges";

export const completionInputSchema = z
  .object({
    revision: z.number().int().positive(),
    ranges: z.array(frameRangeSchema).min(1).max(200).optional(),
    state: z.enum(["done", "draft"]).default("done"),
  })
  .strict();
export const batchSettingsSchema = z
  .object({
    qcBatchSize: z.number().int().min(1).max(50),
    revision: z.number().int().positive(),
  })
  .strict();
export const sendCompletedInputSchema = z
  .object({ idempotencyKey: z.uuid() })
  .strict();
export const annotationProgressSchema = z.object({
  readyRanges: z.array(frameRangeSchema).max(200).default([]),
  sentRanges: z.array(frameRangeSchema).max(200).default([]),
});
export const workflowTrackSchema = z.object({
  id: z.uuid(),
  trackKey: z.string(),
  className: z.string(),
  annotationState: z.enum(["draft", "done", "submitted"]),
  revision: z.number().int().positive(),
  ...annotationProgressSchema.shape,
  ranges: z.array(frameRangeSchema).max(200),
});
export type WorkflowTrack = z.infer<typeof workflowTrackSchema>;
