import "server-only";
import { createHash } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireSession } from "@/features/auth/server/session";
import { readAssignedRecipient } from "@/features/groups/server/assignment-contract";
import { lockJob } from "@/features/jobs/server/access";
import { readJobScope } from "@/features/jobs/server/scope-contract";
import { recordNotification } from "@/features/notifications/server/write-contract";
import { recordActivity } from "@/features/activity/server/write-contract";
import { getDatabase } from "@/shared/server/db";
import { RequestError } from "@/shared/server/errors";
import { normalizeItems, submissionInputSchema } from "../schemas";
import { submissions, submissionRanges } from "./schema";
import { rejectPendingOverlap, validateTrackRanges } from "./validation";

export async function createSubmission(
  headers: Headers,
  inputJob: unknown,
  input: unknown,
) {
  const { user } = await requireSession(headers);
  const jobId = z.uuid().parse(inputJob);
  const { idempotencyKey, items: rawItems } =
    submissionInputSchema.parse(input);
  const items = normalizeItems(rawItems);
  const requestHash = createHash("sha256")
    .update(JSON.stringify(items))
    .digest("hex");
  return getDatabase().transaction(async (tx) => {
    await lockJob(tx, user.id, jobId);
    const scope = await readJobScope(
      tx,
      user.id,
      jobId,
      items.map((item) => item.trackId),
    );
    if (!scope.isAnnotator)
      throw new RequestError(
        403,
        "Chỉ Annotator được gán mới gửi phần việc tới QC.",
      );
    const [existing] = await tx
      .select()
      .from(submissions)
      .where(
        and(
          eq(submissions.jobId, jobId),
          eq(submissions.annotatorId, user.id),
          eq(submissions.idempotencyKey, idempotencyKey),
        ),
      );
    if (existing) {
      if (existing.requestHash !== requestHash)
        throw new RequestError(409, "Khóa gửi lại đã dùng với dữ liệu khác.");
      return existing;
    }
    validateTrackRanges(scope, items);
    await rejectPendingOverlap(tx, jobId, items);
    const qcId = await readAssignedRecipient(
      tx,
      user.id,
      scope.job.groupId,
      scope.job.qcMembershipId,
      "qc",
    );
    const [submission] = await tx
      .insert(submissions)
      .values({
        groupId: scope.job.groupId,
        jobId,
        annotatorId: user.id,
        qcId,
        idempotencyKey,
        requestHash,
      })
      .returning();
    await tx.insert(submissionRanges).values(
      items.flatMap((item) =>
        item.ranges.map((range) => ({
          jobId,
          submissionId: submission.id,
          trackId: item.trackId,
          frameStart: range.start,
          frameEnd: range.end,
        })),
      ),
    );
    await recordActivity(tx, {
      groupId: scope.job.groupId,
      jobId,
      actorId: user.id,
      subjectId: submission.id,
      action: "submission.sent",
      before: null,
      after: { trackCount: items.length, status: "pending" },
    });
    await recordNotification(tx, {
      recipientId: qcId,
      groupId: scope.job.groupId,
      jobId,
      kind: "submission.ready",
      payload: { version: 1, submissionId: submission.id },
    });
    return submission;
  });
}
