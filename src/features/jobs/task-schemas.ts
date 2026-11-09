import { z } from "zod";

export const createTaskSchema = z.object({
  name: z.string().trim().min(1, "Nhập tên Task.").max(150),
});
export const taskSummarySchema = createTaskSchema.extend({ id: z.uuid() });
export type TaskSummary = z.infer<typeof taskSummarySchema>;
