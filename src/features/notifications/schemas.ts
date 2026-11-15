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
export const notificationRecordPageSchema = z.object({
  items: z.array(notificationSchema).max(50),
  next: z.number().int().positive().nullable(),
  unreadCount: z.number().int().nonnegative(),
});

export const notificationContextSchema = z.object({
  jobName: z.string(),
  taskName: z.string(),
  groupName: z.string(),
  annotatorName: z.string(),
  qcName: z.string(),
  status: z.enum(["pending", "changes_requested", "accepted"]),
});
export const notificationListItemSchema = notificationSchema.extend({
  context: notificationContextSchema.nullable(),
});
export const notificationPageSchema = notificationRecordPageSchema.extend({
  items: z.array(notificationListItemSchema).max(50),
});
export type NotificationListItem = z.infer<typeof notificationListItemSchema>;

export const notificationEventSchema = z
  .object({
    version: z.literal(1),
    createdAt: z.iso.datetime(),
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
