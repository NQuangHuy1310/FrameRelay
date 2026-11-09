import { z } from "zod";

export const notificationKindSchema = z.enum([
  "submission.ready",
  "feedback.ready",
]);
export const notificationPayloadSchema = z
  .object({ version: z.literal(1), submissionId: z.uuid() })
  .strict();
export const notificationInputSchema = z
  .object({
    recipientId: z.string().min(1).max(128),
    groupId: z.uuid(),
    jobId: z.uuid(),
    kind: notificationKindSchema,
    payload: notificationPayloadSchema,
  })
  .strict();
export const notificationSchema = notificationInputSchema.extend({
  id: z.uuid(),
  cursor: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  createdAt: z.iso.datetime(),
  readAt: z.iso.datetime().nullable(),
});
export type NotificationPayload = z.infer<typeof notificationPayloadSchema>;
export type NotificationKind = z.infer<typeof notificationKindSchema>;

export const notificationPageQuerySchema = z
  .object({
    before: z.coerce
      .number()
      .int()
      .positive()
      .max(Number.MAX_SAFE_INTEGER)
      .optional(),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  })
  .strict();
export const notificationPageSchema = z.object({
  items: z.array(notificationSchema).max(50),
  next: z.number().int().positive().nullable(),
});

export const notificationEventSchema = z
  .object({
    version: z.literal(1),
    id: z.uuid(),
    cursor: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
    kind: notificationKindSchema,
    groupId: z.uuid(),
    jobId: z.uuid(),
    submissionId: z.uuid(),
  })
  .strict();
export const notificationReplayQuerySchema = z
  .object({
    after: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    limit: z.number().int().min(1).max(50).default(50),
  })
  .strict();
export const notificationReplaySchema = z
  .object({
    events: z.array(notificationEventSchema).max(50),
    cursor: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    hasMore: z.boolean(),
  })
  .strict();
export type NotificationEvent = z.infer<typeof notificationEventSchema>;
