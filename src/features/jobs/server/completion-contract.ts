import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import type { DatabaseTransaction } from "@/shared/server/db/types";
import { RequestError } from "@/shared/server/errors";
import { readJobAccess } from "./access";
import { tracks, trackRanges } from "./schema";

// Caller holds the Job lock and supplies an authenticated actor.
export async function markTrackCompleted(
  tx: DatabaseTransaction,
  userId: string,
  jobId: string,
  trackId: string,
  revision: number,
) {
  const access = await readJobAccess(tx, userId, jobId);
  if (!access.isAnnotator)
    throw new RequestError(403, "Chỉ Annotator được gán mới hoàn thành ID.");
  const [track] = await tx
    .select()
    .from(tracks)
    .where(and(eq(tracks.jobId, jobId), eq(tracks.id, trackId)));
  if (!track) throw new RequestError(404, "Không tìm thấy ID trong Job.");
  if (track.annotationState !== "draft") return { track, changed: false };
  if (track.revision !== revision)
    throw new RequestError(409, "ID đã thay đổi. Hãy tải lại dữ liệu.");
  const [range] = await tx
    .select({ id: trackRanges.id })
    .from(trackRanges)
    .where(eq(trackRanges.trackId, trackId))
    .limit(1);
  if (!range) throw new RequestError(400, "ID chưa có phạm vi frame thực tế.");
  const [updated] = await tx
    .update(tracks)
    .set({ annotationState: "done", revision: track.revision + 1 })
    .where(eq(tracks.id, trackId))
    .returning();
  return { track: updated, changed: true };
}

export async function readCompletedTracks(
  tx: DatabaseTransaction,
  userId: string,
  jobId: string,
) {
  const access = await readJobAccess(tx, userId, jobId);
  if (!access.isAnnotator)
    throw new RequestError(
      403,
      "Chỉ Annotator được gán mới gửi các ID đã Done.",
    );
  const ready = await tx
    .select({ id: tracks.id })
    .from(tracks)
    .where(and(eq(tracks.jobId, jobId), eq(tracks.annotationState, "done")))
    .orderBy(tracks.id)
    .limit(50);
  const ranges = ready.length
    ? await tx
        .select()
        .from(trackRanges)
        .where(
          inArray(
            trackRanges.trackId,
            ready.map((track) => track.id),
          ),
        )
        .orderBy(trackRanges.frameStart)
    : [];
  return {
    access,
    items: ready.map((track) => ({
      trackId: track.id,
      ranges: ranges
        .filter((range) => range.trackId === track.id)
        .map((range) => ({ start: range.frameStart, end: range.frameEnd })),
    })),
  };
}

export async function markTracksSubmitted(
  tx: DatabaseTransaction,
  userId: string,
  jobId: string,
  ids: string[],
) {
  const access = await readJobAccess(tx, userId, jobId);
  if (!access.isAnnotator)
    throw new RequestError(403, "Không có quyền gửi ID.");
  await tx
    .update(tracks)
    .set({
      annotationState: "submitted",
      revision: sql`${tracks.revision} + 1`,
    })
    .where(
      and(
        eq(tracks.jobId, jobId),
        inArray(tracks.id, ids),
        eq(tracks.annotationState, "done"),
      ),
    );
}
