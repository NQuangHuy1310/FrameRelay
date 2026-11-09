import { z } from "zod";

import { frameSchema, frameRangeSchema } from "./ranges";
export const createJobSchema = z
  .object({
    taskId: z.uuid("Chọn Task cho Job."),
    name: z.string().trim().min(1, "Nhập tên Job.").max(150),
    frameStart: frameSchema.default(0),
    frameEnd: frameSchema,
    objectCount: z.number().int().min(1).max(2147483647).optional(),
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

const jobCountSchema = z
  .number({ error: "Nhập số lượng hợp lệ." })
  .int("Nhập số nguyên.")
  .min(1, "Số lượng phải lớn hơn 0.")
  .max(2147483647);

export const createJobFormSchema = z
  .object({
    taskId: z.uuid("Chọn Task cho Job."),
    name: z.string().trim().min(1, "Nhập tên Job.").max(150),
    objectCount: jobCountSchema,
    frameCount: jobCountSchema,
    annotatorId: z.string().min(1, "Chọn Annotator."),
    qcId: z.string().min(1, "Chọn QC."),
  })
  .refine((value) => value.annotatorId !== value.qcId, {
    message: "Annotator và QC phải khác nhau.",
    path: ["qcId"],
  })
  .transform(({ frameCount, ...values }) => ({
    ...values,
    frameStart: 0,
    frameEnd: frameCount - 1,
  }));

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
  taskId: z.uuid(),
  annotatorMembershipId: z.uuid(),
  qcMembershipId: z.uuid(),
  id: z.uuid(),
  name: z.string(),
  frameStart: frameSchema,
  frameEnd: frameSchema,
  objectCount: z.number().int().positive().nullable(),
});
export const jobDetailsSchema = z.object({
  taskName: z.string(),
  job: jobSummarySchema.extend({
    groupId: z.uuid(),
    qcBatchSize: z.number().int().min(1).max(50),
    workflowRevision: z.number().int().positive(),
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
