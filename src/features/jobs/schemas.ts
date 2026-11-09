import { z } from "zod";

import { frameSchema, frameRangeSchema } from "./ranges";
export const createJobSchema = z
  .object({
    name: z.string().trim().min(1, "Nhập tên Job.").max(150),
    frameStart: frameSchema.default(0),
    frameEnd: frameSchema,
    annotatorId: z.string().min(1).max(128),
    qcId: z.string().min(1).max(128),
  })
  .refine((value) => value.frameStart <= value.frameEnd, {
    message: "Frame cuối phải lớn hơn hoặc bằng frame đầu.",
    path: ["frameEnd"],
  })
  .refine((value) => value.annotatorId !== value.qcId, {
    message: "Annotator và QC phải khác nhau.",
    path: ["qcId"],
  });

export const createTrackSchema = z.object({
  trackKey: z.string().trim().min(1, "Nhập Track ID.").max(80),
  className: z.string().trim().max(100).default(""),
  ranges: z.array(frameRangeSchema).min(1, "Nhập ít nhất một range.").max(200),
});
export const trackPageQuerySchema = z
  .object({
    limit: z.coerce.number().int().min(1).max(50).default(50),
    after: z.uuid().optional(),
  })
  .strict();

export const jobSummarySchema = z.object({
  id: z.uuid(),
  name: z.string(),
  frameStart: frameSchema,
  frameEnd: frameSchema,
});
export const jobDetailsSchema = z.object({
  job: jobSummarySchema.extend({
    groupId: z.uuid(),
    annotatorMembershipId: z.uuid(),
    qcMembershipId: z.uuid(),
  }),
  isOwner: z.boolean(),
  isAnnotator: z.boolean(),
  isQc: z.boolean(),
  userId: z.string(),
  people: z.array(
    z.object({ id: z.uuid(), userId: z.string(), name: z.string() }),
  ),
});
export const trackPageSchema = z.object({
  tracks: z
    .array(createTrackSchema.extend({ id: z.uuid(), jobId: z.uuid() }))
    .max(50),
  next: z.uuid().nullable(),
});
export const errorCatalogSchema = z.array(
  z.object({ code: z.string().max(80), label: z.string().max(240) }),
);
export type JobDetails = z.infer<typeof jobDetailsSchema>;
