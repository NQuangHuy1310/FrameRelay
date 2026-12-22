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
      "track.completed",
      "track.note.updated",
      "track.created",
      "track.presence.updated",
      "job.batch.updated",
      "qc.correction.verified",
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

export const activityPageQuerySchema = z
  .object({
    after: z.uuid().optional(),
    action: activityInputSchema.shape.action.optional(),
    actorId: activityInputSchema.shape.actorId.optional(),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  })
  .strict();

export const activityPageSchema = z.object({
  items: z
    .array(
      z.object({
        ...activityInputSchema.shape,
        id: z.uuid(),
        actorName: z.string(),
        createdAt: z.iso.datetime(),
      }),
    )
    .max(50),
  next: z.uuid().nullable(),
  total: z.number().int().nonnegative(),
  actors: z.array(
    z.object({ id: z.string().min(1).max(128), name: z.string() }),
  ),
});

export type ActivityEntry = z.infer<typeof activityPageSchema>["items"][number];
export type ActivityAction = ActivityEntry["action"];
