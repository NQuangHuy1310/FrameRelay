import "server-only";
import { and, count, eq, inArray, sql } from "drizzle-orm";
import type { DatabaseTransaction } from "@/shared/server/db/types";
import { RequestError } from "@/shared/server/errors";
import { readJobAccess, lockJob } from "./access";
import { annotationProgressSchema } from "../workflow-schemas";
import { tracks, trackRanges } from "./schema";
import { prepareObjectPage, readObjectCursor } from "./object-page";
import { fullyAnnotated, readAnnotationSummary } from "./annotation-summary";

type Window = {
  startFrame: number;
  endFrame: number;
  trackLimit: number;
  afterTrackId?: string;
};

// Caller validates a bounded window; full ranges are returned for presence checks.
export async function readJobReviewScope(
  tx: DatabaseTransaction,
  userId: string,
  jobId: string,
  query: Window,
) {
  let access = await readJobAccess(tx, userId, jobId);
  if (
    query.startFrame < access.job.frameStart ||
    query.endFrame > access.job.frameEnd
  )
    throw new RequestError(400, "Vùng đọc vượt giới hạn Job.");
  const cursor = query.afterTrackId
    ? await readObjectCursor(tx, jobId, query.afterTrackId)
    : undefined;
  if (query.afterTrackId && !cursor)
    throw new RequestError(400, "Cursor ID không thuộc Job.");
  if (access.job.objectCount) {
    access = await lockJob(tx, userId, jobId);
    await prepareObjectPage(tx, access.job, cursor?.trackKey, query.trackLimit);
  }
  const order = sql`case when ${tracks.trackKey} ~ '^[1-9][0-9]*$' then length(${tracks.trackKey}) else 2147483647 end`;
  const cursorOrder =
    cursor && /^[1-9][0-9]*$/.test(cursor.trackKey)
      ? cursor.trackKey.length
      : 2147483647;
  const page = await tx
    .select()
    .from(tracks)
    .where(
      and(
        eq(tracks.jobId, jobId),
        cursor
          ? sql`(${order}, ${tracks.trackKey}, ${tracks.id}) > (${cursorOrder}, ${cursor.trackKey}, ${cursor.id})`
          : undefined,
      ),
    )
    .orderBy(order, tracks.trackKey, tracks.id)
    .limit(query.trackLimit + 1);
  const visible = page.slice(0, query.trackLimit);
  const ranges = visible.length
    ? await tx
        .select()
        .from(trackRanges)
        .where(
          inArray(
            trackRanges.trackId,
            visible.map((track) => track.id),
          ),
        )
        .orderBy(trackRanges.frameStart)
    : [];
  const [ready] = await tx
    .select({
      value: count(),
      whole: sql<number>`count(*) filter (where ${fullyAnnotated})::int`,
    })
    .from(tracks)
    .where(and(eq(tracks.jobId, jobId), eq(tracks.annotationState, "done")));
  return {
    access,
    doneCount: ready.value,
    batchReadyCount: ready.whole,
    annotationSummary: await readAnnotationSummary(
      tx,
      jobId,
      access.job.objectCount,
    ),
    tracks: visible.map((track) => ({
      ...track,
      ...annotationProgressSchema.parse(track),
      ranges: ranges
        .filter((range) => range.trackId === track.id)
        .map((range) => ({ start: range.frameStart, end: range.frameEnd })),
    })),
    next: page.length > query.trackLimit ? visible.at(-1)!.id : null,
  };
}

export async function requireCompletedTrack(
  tx: DatabaseTransaction,
  userId: string,
  jobId: string,
  trackId: string,
) {
  const access = await readJobAccess(tx, userId, jobId);
  const [track] = await tx
    .select()
    .from(tracks)
    .where(and(eq(tracks.jobId, jobId), eq(tracks.id, trackId)));
  if (!track) throw new RequestError(404, "Không tìm thấy ID trong Job.");
  if (!annotationProgressSchema.parse(track).sentRanges.length)
    throw new RequestError(409, "ID chưa hoàn thành và gửi QC.");
  return { ...access, track };
}
