import { z } from "zod";

const snapshot = z.record(z.string().max(80), z.json()).nullable();
export const activityInputSchema = z
  .object({
    groupId: z.uuid(),
    jobId: z.uuid(),
    actorId: z.string().min(1).max(128),
    subjectId: z.uuid(),
    action: z.enum([
      "submission.sent",
      "qc.cell.updated",
      "feedback.sent",
      "correction.reported",
      "submission.resubmitted",
    ]),
    before: snapshot,
    after: snapshot,
  })
  .strict()
  .refine(
    (value) =>
      new TextEncoder().encode(JSON.stringify(value)).byteLength <= 16384,
    "Activity exceeds 16 KiB",
  );
export type ActivityInput = z.infer<typeof activityInputSchema>;
