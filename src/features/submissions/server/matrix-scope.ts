import "server-only";
import { and, eq, gt, gte, inArray, lte } from "drizzle-orm";
import { trackReference } from "@/features/jobs/scope-schema";
import type { DatabaseTransaction } from "@/shared/server/db/types";
import { RequestError } from "@/shared/server/errors";
import { readSubmissionAccess } from "./access";
import { submissionRanges } from "./schema";

type Window = {
  startFrame: number;
  endFrame: number;
  trackLimit: number;
  afterTrackId?: string;
};

// Internal server contract: caller validates the window and supplies a verified actor.
export async function readMatrixScope(
  tx: DatabaseTransaction,
  userId: string,
  submissionId: string,
  query: Window,
) {
  const access = await readSubmissionAccess(tx, userId, submissionId);
  if (
    query.startFrame < access.job.frameStart ||
    query.endFrame > access.job.frameEnd
  )
    throw new RequestError(400, "Vùng Matrix vượt giới hạn frame của Job.");
  await validateCursor(tx, submissionId, query.afterTrackId);
  const rows = await readTracks(tx, submissionId, query);
  const tracks = rows.slice(0, query.trackLimit);
  const ranges = tracks.length
    ? await tx
        .select({
          trackId: submissionRanges.trackId,
          start: submissionRanges.frameStart,
          end: submissionRanges.frameEnd,
        })
        .from(submissionRanges)
        .where(
          and(
            eq(submissionRanges.submissionId, submissionId),
            inArray(
              submissionRanges.trackId,
              tracks.map((track) => track.id),
            ),
            lte(submissionRanges.frameStart, query.endFrame),
            gte(submissionRanges.frameEnd, query.startFrame),
          ),
        )
        .orderBy(submissionRanges.frameStart)
    : [];
  return {
    jobId: access.job.id,
    tracks: tracks.map((track) => ({
      ...track,
      ranges: ranges
        .filter((range) => range.trackId === track.id)
        .map((range) => ({
          start: Math.max(range.start, query.startFrame),
          end: Math.min(range.end, query.endFrame),
        })),
    })),
    nextTrackId: rows.length > query.trackLimit ? tracks.at(-1)!.id : null,
  };
}

async function validateCursor(
  tx: DatabaseTransaction,
  submissionId: string,
  cursor?: string,
) {
  if (!cursor) return;
  const [row] = await tx
    .select({ id: submissionRanges.id })
    .from(submissionRanges)
    .where(
      and(
        eq(submissionRanges.submissionId, submissionId),
        eq(submissionRanges.trackId, cursor),
      ),
    )
    .limit(1);
  if (!row) throw new RequestError(400, "Cursor Track không thuộc lượt gửi.");
}

async function readTracks(
  tx: DatabaseTransaction,
  submissionId: string,
  query: Window,
) {
  return tx
    .selectDistinct({ id: trackReference.id, label: trackReference.trackKey })
    .from(submissionRanges)
    .innerJoin(trackReference, eq(trackReference.id, submissionRanges.trackId))
    .where(
      and(
        eq(submissionRanges.submissionId, submissionId),
        query.afterTrackId
          ? gt(submissionRanges.trackId, query.afterTrackId)
          : undefined,
        lte(submissionRanges.frameStart, query.endFrame),
        gte(submissionRanges.frameEnd, query.startFrame),
      ),
    )
    .orderBy(trackReference.id)
    .limit(query.trackLimit + 1);
}
