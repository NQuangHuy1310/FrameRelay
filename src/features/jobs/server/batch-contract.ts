import "server-only";
import { eq } from "drizzle-orm";
import type { DatabaseTransaction } from "@/shared/server/db/types";
import { RequestError } from "@/shared/server/errors";
import { batchSettingsSchema } from "../workflow-schemas";
import { readJobAccess } from "./access";
import { jobs } from "./schema";

// Caller holds the Job lock; changing the threshold does not send work as the owner.
export async function updateBatchSettings(
  tx: DatabaseTransaction,
  userId: string,
  jobId: string,
  input: unknown,
) {
  const access = await readJobAccess(tx, userId, jobId);
  if (!access.isOwner)
    throw new RequestError(403, "Chỉ người tạo nhóm được đặt ngưỡng gửi QC.");
  const values = batchSettingsSchema.parse(input);
  if (access.job.qcBatchSize === values.qcBatchSize)
    return { before: access.job, job: access.job, changed: false };
  if (access.job.workflowRevision !== values.revision)
    throw new RequestError(409, "Cấu hình đã thay đổi. Hãy tải lại dữ liệu.");
  const [job] = await tx
    .update(jobs)
    .set({
      qcBatchSize: values.qcBatchSize,
      workflowRevision: values.revision + 1,
    })
    .where(eq(jobs.id, jobId))
    .returning();
  return { before: access.job, job, changed: true };
}
