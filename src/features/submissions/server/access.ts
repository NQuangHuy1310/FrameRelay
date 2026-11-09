import "server-only";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDatabase } from "@/shared/server/db";
import type { Database, DatabaseTransaction } from "@/shared/server/db/types";
import { RequestError } from "@/shared/server/errors";
import { requireSession } from "@/features/auth/server/session";
import { readJobAccess } from "@/features/jobs/server/access";
import { submissions } from "./schema";

export async function getSubmissionAccess(headers: Headers, input: unknown) {
  const { user } = await requireSession(headers);
  return readSubmissionAccess(getDatabase(), user.id, z.uuid().parse(input));
}

export async function readSubmissionAccess(
  database: Database | DatabaseTransaction,
  userId: string,
  submissionId: string,
) {
  const [submission] = await database
    .select()
    .from(submissions)
    .where(eq(submissions.id, submissionId));
  if (!submission) throw new RequestError(404, "Không tìm thấy lượt gửi.");
  const access = await readJobAccess(database, userId, submission.jobId);
  return { ...access, submission };
}
