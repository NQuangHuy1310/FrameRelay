import { z } from "zod";

export const workModeSchema = z.enum(["action", "qc", "fix", "sent"]);
export const workQueueQuerySchema = z
  .object({
    mode: workModeSchema.default("action"),
    search: z.string().trim().max(120).default(""),
    group: z.string().trim().max(120).default(""),
    task: z.string().trim().max(120).default(""),
    jobId: z.uuid().optional(),
    after: z.string().max(512).optional(),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  })
  .strict();
export const workTargetSchema = z.object({
  trackId: z.uuid(),
  frame: z.number().int().nonnegative(),
  afterTrackId: z.uuid().nullable(),
  submissionId: z.uuid(),
});
export type WorkTarget = z.infer<typeof workTargetSchema>;
export const workJobSchema = z.object({
  id: z.uuid(),
  groupId: z.uuid(),
  taskId: z.uuid(),
  name: z.string(),
  groupName: z.string(),
  taskName: z.string(),
  annotatorName: z.string(),
  qcName: z.string(),
  isQc: z.boolean(),
  isAnnotator: z.boolean(),
  firstReview: z.number().int().nonnegative(),
  fixed: z.number().int().nonnegative(),
  open: z.number().int().nonnegative(),
  submissionCount: z.number().int().nonnegative(),
  sentAt: z.string(),
  target: workTargetSchema.nullable(),
});
export const workQueuePageSchema = z.object({
  items: z.array(workJobSchema).max(50),
  next: z.string().nullable(),
  totals: z.object({
    action: z.number().int().nonnegative(),
    qc: z.number().int().nonnegative(),
    fix: z.number().int().nonnegative(),
    sent: z.number().int().nonnegative(),
  }),
});
export type WorkJob = z.infer<typeof workJobSchema>;
export type WorkMode = z.infer<typeof workModeSchema>;
export type WorkQueueQuery = z.infer<typeof workQueueQuerySchema>;
