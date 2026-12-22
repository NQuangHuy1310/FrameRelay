import "server-only";
import { and, eq, or, gte, lte } from "drizzle-orm";
import { z } from "zod";
import { requireSession } from "@/features/auth/server/session";
import { readJobReviewScope } from "@/features/jobs/server/review-scope-contract";
import { readTrackNotes } from "@/features/jobs/server/track-notes-contract";
import { readTrackSubmissions } from "@/features/submissions/server/track-review-contract";
import { readErrorCatalog } from "@/features/groups/server/error-catalog";
import { getDatabase } from "@/shared/server/db";
import type { DatabaseTransaction } from "@/shared/server/db/types";
import { RequestError } from "@/shared/server/errors";
import { matrixQuerySchema, type MatrixQuery } from "../schemas";
import { jobReviewResponseSchema } from "../job-review-schemas";
import { MATRIX_LIMITS } from "../region-contract";
import { readCellErrors } from "./cell-errors";
import { qcCells } from "./schema";

export async function getJobReview(
  headers: Headers,
  inputJob: unknown,
  input: unknown,
) {
  const { user } = await requireSession(headers);
  const jobId = z.uuid().parse(inputJob);
  const query = matrixQuerySchema.parse(input);
  return getDatabase().transaction(
    async (tx) => {
      const scope = await readJobReviewScope(tx, user.id, jobId, query);
      const active = await readTrackSubmissions(
        tx,
        user.id,
        jobId,
        scope.tracks
          .filter((track) => track.sentRanges.length > 0)
          .map((track) => track.id),
        query,
      );
      const cells = await readActiveCells(tx, active, query);
      const { access } = scope;
      const response = {
        tracks: scope.tracks.map((track) => ({
          ...track,
          reviewOpen: active.some(
            (item) => item.trackId === track.id && item.status === "pending",
          ),
        })),
        next: scope.next,
        doneCount: scope.doneCount,
        batchReadyCount: scope.batchReadyCount,
        annotationSummary: scope.annotationSummary,
        notes: await readTrackNotes(
          tx,
          user.id,
          jobId,
          scope.tracks.map((track) => track.id),
        ),
        cells,
        isAnnotator: access.isAnnotator,
        isQc: access.isQc,
        isOwner: access.isOwner,
        qcBatchSize: access.job.qcBatchSize,
        workflowRevision: access.job.workflowRevision,
        catalog: await readErrorCatalog(tx, user.id, access.job.groupId),
      };
      if (Buffer.byteLength(JSON.stringify(response)) > MATRIX_LIMITS.bytes)
        throw new RequestError(
          413,
          "Vùng đọc quá lớn. Hãy giảm phạm vi frame.",
        );
      return jobReviewResponseSchema.parse(response);
    },
    { isolationLevel: "read committed" },
  );
}

async function readActiveCells(
  tx: DatabaseTransaction,
  active: { trackId: string; submissionId: string }[],
  query: MatrixQuery,
) {
  if (!active.length) return [];
  const rows = await tx
    .select()
    .from(qcCells)
    .where(
      and(
        or(
          ...active.map((item) =>
            and(
              eq(qcCells.submissionId, item.submissionId),
              eq(qcCells.trackId, item.trackId),
            ),
          ),
        ),
        gte(qcCells.frame, query.startFrame),
        lte(qcCells.frame, query.endFrame),
      ),
    )
    .limit(10001);
  const codes = await readCellErrors(
    tx,
    rows.map((row) => row.id),
  );
  return rows.map((row) => ({
    trackId: row.trackId,
    frame: row.frame,
    submissionId: row.submissionId,
    result: { review: row.review, errorCodes: codes.get(row.id) ?? [] },
    resolution: row.resolution,
    revision: row.revision,
  }));
}
