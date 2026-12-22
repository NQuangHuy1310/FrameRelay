import { z } from "zod";
import { workflowTrackSchema } from "@/features/jobs/workflow-schemas";
import { trackNoteSchema } from "@/features/jobs/note-schemas";
import { cellResultSchema } from "./region-contract";

export const jobCellSchema = z.object({
  trackId: z.uuid(),
  frame: z.number().int().min(0).max(2147483647),
  submissionId: z.uuid(),
  result: cellResultSchema,
  resolution: z.enum(["none", "open", "fixed", "verified"]),
  revision: z.number().int().positive(),
});
export const jobReviewResponseSchema = z.object({
  tracks: z
    .array(workflowTrackSchema.extend({ reviewOpen: z.boolean() }))
    .max(50),
  cells: z.array(jobCellSchema).max(10000),
  next: z.uuid().nullable(),
  doneCount: z.number().int().nonnegative(),
  batchReadyCount: z.number().int().nonnegative(),
  annotationSummary: z.object({
    total: z.number().int().nonnegative(),
    completed: z.number().int().nonnegative(),
  }),
  notes: z.array(trackNoteSchema).max(100),
  isAnnotator: z.boolean(),
  isQc: z.boolean(),
  isOwner: z.boolean(),
  qcBatchSize: z.number().int().min(1).max(50),
  workflowRevision: z.number().int().positive(),
  catalog: z.array(
    z.object({ code: z.string().max(80), label: z.string().max(240) }),
  ),
});
const cellTarget = {
  trackId: z.uuid(),
  frame: z.number().int().min(0).max(2147483647),
  revision: z.number().int().min(0),
};
export const jobCellMutationSchema = z.discriminatedUnion("action", [
  z
    .object({
      ...cellTarget,
      action: z.literal("review"),
      errorCodes: z
        .array(z.string().min(1).max(80))
        .max(32)
        .refine((codes) => new Set(codes).size === codes.length),
    })
    .strict(),
  z.object({ ...cellTarget, action: z.literal("fix") }).strict(),
  z.object({ ...cellTarget, action: z.literal("verify") }).strict(),
]);
export type JobReview = z.infer<typeof jobReviewResponseSchema>;
export type JobCell = z.infer<typeof jobCellSchema>;
export type JobCellMutation = z.infer<typeof jobCellMutationSchema>;
