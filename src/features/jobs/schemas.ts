import { z } from "zod";

import { frameSchema, frameRangeSchema } from "./ranges";
export const createJobSchema = z.object({
  name: z.string().trim().min(1, "Nhập tên Job.").max(150),
  frameStart: frameSchema.default(0), frameEnd: frameSchema,
  annotatorId: z.string().min(1).max(128), qcId: z.string().min(1).max(128),
}).refine((value) => value.frameStart <= value.frameEnd, { message: "Frame cuối phải lớn hơn hoặc bằng frame đầu.", path: ["frameEnd"] })
  .refine((value) => value.annotatorId !== value.qcId, { message: "Annotator và QC phải khác nhau.", path: ["qcId"] });

export const createTrackSchema = z.object({
  trackKey: z.string().trim().min(1, "Nhập Track ID.").max(80),
  className: z.string().trim().max(100).default(""),
  ranges: z.array(frameRangeSchema).min(1, "Nhập ít nhất một range.").max(200),
});
export const trackPageQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(50), after: z.uuid().optional(),
}).strict();
