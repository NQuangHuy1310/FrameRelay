import { z } from "zod";
import { frameRangeSchema, normalizeRanges } from "@/features/jobs/ranges";

export const submissionStatusSchema = z.enum([
  "pending",
  "changes_requested",
  "accepted",
]);
export const submissionItemSchema = z
  .object({
    trackId: z.uuid().toLowerCase(),
    ranges: z.array(frameRangeSchema).min(1).max(200),
  })
  .strict();
const MAX_ITEMS = 50;
const MAX_RANGES = 200;
export const submissionInputSchema = z
  .object({
    idempotencyKey: z.uuid().toLowerCase(),
    items: z.array(submissionItemSchema).min(1).max(MAX_ITEMS),
  })
  .strict()
  .refine(
    ({ items }) =>
      new Set(items.map((item) => item.trackId)).size === items.length,
    "Mỗi Track chỉ xuất hiện một lần trong request.",
  )
  .refine(
    ({ items }) =>
      items.reduce((count, item) => count + item.ranges.length, 0) <=
      MAX_RANGES,
    "Mỗi request tối đa 200 ranges; hãy chia thành nhiều lượt gửi.",
  );

// Keeps input order; each batch satisfies submissionInputSchema limits.
export function splitSubmissionItems(
  items: z.infer<typeof submissionItemSchema>[],
) {
  const batches: (typeof items)[] = [];
  let ranges = 0;
  for (const item of items) {
    const current = batches.at(-1);
    if (
      current &&
      current.length < MAX_ITEMS &&
      ranges + item.ranges.length <= MAX_RANGES
    ) {
      current.push(item);
      ranges += item.ranges.length;
    } else {
      batches.push([item]);
      ranges = item.ranges.length;
    }
  }
  return batches;
}

export function normalizeItems(
  items: z.infer<typeof submissionInputSchema>["items"],
) {
  return items
    .map((item) => ({
      trackId: item.trackId,
      ranges: normalizeRanges(item.ranges),
    }))
    .sort((a, b) => a.trackId.localeCompare(b.trackId));
}

export const submissionFormSchema = z
  .object({
    items: z
      .array(submissionItemSchema.extend({ trackLabel: z.string().max(80) }))
      .min(1)
      .max(50),
  })
  .refine(
    ({ items }) =>
      items.reduce((count, item) => count + item.ranges.length, 0) <= 200,
    "Mỗi request tối đa 200 ranges.",
  );

export const submissionPageQuerySchema = z
  .object({
    after: z.uuid().optional(),
    limit: z.coerce.number().int().min(1).max(50).default(20),
    status: submissionStatusSchema.optional(),
  })
  .strict();
export const inboxQuerySchema = submissionPageQuerySchema.extend({
  mode: z.enum(["inbox", "sent"]).default("inbox"),
});
export const submissionSummarySchema = z.object({
  id: z.uuid(),
  groupId: z.uuid(),
  jobId: z.uuid(),
  jobName: z.string(),
  annotatorId: z.string(),
  qcId: z.string(),
  status: submissionStatusSchema,
  createdAt: z.iso.datetime(),
});
export const submissionPageSchema = z.object({
  items: z.array(submissionSummarySchema).max(50),
  next: z.uuid().nullable(),
});
export const submissionDetailSchema = z.object({
  submission: submissionSummarySchema,
  items: z
    .array(submissionItemSchema.extend({ trackLabel: z.string() }))
    .max(50),
  isAnnotator: z.boolean(),
  isQc: z.boolean(),
  isOwner: z.boolean(),
});
