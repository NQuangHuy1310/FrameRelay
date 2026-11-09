import "server-only";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireSession } from "@/features/auth/server/session";
import { lockJob } from "@/features/jobs/server/access";
import { requireCompletedTrack } from "@/features/jobs/server/review-scope-contract";
import { requireTrackReview } from "@/features/submissions/server/track-review-contract";
import { readErrorCatalog } from "@/features/groups/server/error-catalog";
import { recordActivity } from "@/features/activity/server/write-contract";
import { getDatabase } from "@/shared/server/db";
import type { DatabaseTransaction } from "@/shared/server/db/types";
import { RequestError } from "@/shared/server/errors";
import {
  jobCellMutationSchema,
  type JobCellMutation,
} from "../job-review-schemas";
import { reviewTransition } from "../review-transition";
import { qcCells, qcCellErrors } from "./schema";

export async function updateJobCell(
  headers: Headers,
  inputJob: unknown,
  input: unknown,
) {
  const { user } = await requireSession(headers);
  const jobId = z.uuid().parse(inputJob);
  const values = jobCellMutationSchema.parse(input);
  return getDatabase().transaction(async (tx) => {
    await lockJob(tx, user.id, jobId);
    const access = await requireCompletedTrack(
      tx,
      user.id,
      jobId,
      values.trackId,
    );
    if (values.action === "fix" ? !access.isAnnotator : !access.isQc)
      throw new RequestError(
        403,
        "Bạn không được thực hiện thao tác này trên Job.",
      );
    const { submissionId } = await requireTrackReview(
      tx,
      user.id,
      jobId,
      values.trackId,
      values.frame,
    );
    const catalog = await readErrorCatalog(tx, user.id, access.job.groupId);
    if (
      values.action === "review" &&
      values.errorCodes.some(
        (code) => !catalog.some((item) => item.code === code),
      )
    )
      throw new RequestError(400, "Mã lỗi không thuộc danh mục của nhóm.");
    await writeCell(tx, { ...access, actorId: user.id, submissionId }, values);
    return { ok: true };
  });
}

type Scope = {
  isAnnotator: boolean;
  isQc: boolean;
  actorId: string;
  submissionId: string;
  job: { id: string; groupId: string };
  track: { trackKey: string };
};

type SavedCell = typeof qcCells.$inferSelect;
type State = NonNullable<ReturnType<typeof reviewTransition>>;

async function writeCell(
  tx: DatabaseTransaction,
  scope: Scope,
  input: JobCellMutation,
) {
  const [cell] = await tx
    .select()
    .from(qcCells)
    .where(
      and(
        eq(qcCells.submissionId, scope.submissionId),
        eq(qcCells.trackId, input.trackId),
        eq(qcCells.frame, input.frame),
      ),
    );
  const errors = cell
    ? await tx
        .select({ code: qcCellErrors.code })
        .from(qcCellErrors)
        .where(eq(qcCellErrors.cellId, cell.id))
        .orderBy(qcCellErrors.code)
    : [];
  const before = cell
    ? {
        errorCodes: errors.map((item) => item.code),
        resolution: cell.resolution,
      }
    : null;
  const after = reviewTransition(scope, before, input);
  if (!after)
    throw new RequestError(
      409,
      "Trạng thái ô không cho phép thao tác. Hãy tải lại dữ liệu.",
    );
  if (before && JSON.stringify(before) === JSON.stringify(after)) return;
  if ((cell?.revision ?? 0) !== input.revision)
    throw new RequestError(
      409,
      "Ô đã được cập nhật ở nơi khác. Hãy tải lại trước khi sửa.",
    );
  const saved = await persistCell(tx, scope, input, cell, after);
  await recordCellChange(tx, scope, input, cell, before, saved, after);
}

async function persistCell(
  tx: DatabaseTransaction,
  scope: Scope,
  input: JobCellMutation,
  cell: SavedCell | undefined,
  after: State,
) {
  const values = {
    review: "reviewed" as const,
    resolution: after.resolution,
    revision: (cell?.revision ?? 0) + 1,
  };
  const [saved] = cell
    ? await tx
        .update(qcCells)
        .set(values)
        .where(eq(qcCells.id, cell.id))
        .returning()
    : await tx
        .insert(qcCells)
        .values({
          ...values,
          groupId: scope.job.groupId,
          jobId: scope.job.id,
          submissionId: scope.submissionId,
          trackId: input.trackId,
          frame: input.frame,
        })
        .returning();
  if (input.action === "review") {
    await tx.delete(qcCellErrors).where(eq(qcCellErrors.cellId, saved.id));
    if (after.errorCodes.length)
      await tx.insert(qcCellErrors).values(
        after.errorCodes.map((code) => ({
          cellId: saved.id,
          groupId: scope.job.groupId,
          code,
        })),
      );
  }
  return saved;
}

async function recordCellChange(
  tx: DatabaseTransaction,
  scope: Scope,
  input: JobCellMutation,
  cell: SavedCell | undefined,
  before: State | null,
  saved: SavedCell,
  after: State,
) {
  await recordActivity(tx, {
    groupId: scope.job.groupId,
    jobId: scope.job.id,
    actorId: scope.actorId,
    subjectId: saved.id,
    action:
      input.action === "fix"
        ? "correction.reported"
        : input.action === "verify"
          ? "qc.correction.verified"
          : "qc.cell.updated",
    before:
      before && cell
        ? { ...before, review: cell.review, revision: cell.revision }
        : null,
    after: {
      ...after,
      review: saved.review,
      trackKey: scope.track.trackKey,
      trackId: input.trackId,
      frame: input.frame,
      submissionId: scope.submissionId,
      revision: saved.revision,
    },
  });
}
