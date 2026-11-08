import { z } from "zod";

export const frameSchema = z.number().int().min(0).max(2147483647);
export const createJobSchema = z.object({
  name: z.string().trim().min(1, "Nhập tên Job.").max(150),
  frameStart: frameSchema.default(0), frameEnd: frameSchema,
  annotatorId: z.string().min(1).max(128), qcId: z.string().min(1).max(128),
}).refine((value) => value.frameStart <= value.frameEnd, { message: "Frame cuối phải lớn hơn hoặc bằng frame đầu.", path: ["frameEnd"] })
  .refine((value) => value.annotatorId !== value.qcId, { message: "Annotator và QC phải khác nhau.", path: ["qcId"] });
