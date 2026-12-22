import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import type { z } from "zod";
import type { DatabaseTransaction } from "@/shared/server/db/types";
import { RequestError } from "@/shared/server/errors";
import { readJobAccess } from "./access";
import { fullyAnnotated } from "./annotation-summary";
import { tracks, trackRanges } from "./schema";
import { normalizeRanges, type FrameRange } from "../ranges";
import { subtractRanges } from "../annotation-progress";
import {
  annotationProgressSchema,
  type completionInputSchema,
} from "../workflow-schemas";

// Caller holds the Job lock and supplies an authenticated actor.
export async function markTrackCompleted(
  tx: DatabaseTransaction,
  userId: string,
  jobId: string,
  trackId: string,
  input: z.infer<typeof completionInputSchema>,
) {
  const access = await readJobAccess(tx, userId, jobId);
  if (!access.isAnnotator)
    throw new RequestError(403, "Chỉ Annotator được gán mới hoàn thành ID.");
  const [record] = await tx
    .select()
    .from(tracks)
    .where(and(eq(tracks.jobId, jobId), eq(tracks.id, trackId)));
  if (!record) throw new RequestError(404, "Không tìm thấy ID trong Job.");
  const track = { ...record, ...annotationProgressSchema.parse(record) };
  const rows = await tx
    .select()
    .from(trackRanges)
    .where(eq(trackRanges.trackId, trackId));
  const presence = rows.map((range) => ({
    start: range.frameStart,
    end: range.frameEnd,
  }));
  const readyRanges = prepareReadyRanges(track, presence, input);
  if (JSON.stringify(readyRanges) === JSON.stringify(track.readyRanges))
    return { track, changed: false, before: track };
  if (track.revision !== input.revision)
    throw new RequestError(409, "ID đã thay đổi. Hãy tải lại dữ liệu.");
  const [updated] = await tx
    .update(tracks)
    .set({
      readyRanges,
      annotationState: readyRanges.length
        ? "done"
        : track.sentRanges.length
          ? "submitted"
          : "draft",
      revision: track.revision + 1,
    })
    .where(eq(tracks.id, trackId))
    .returning();
  return { track: updated, changed: true, before: track };
}

function prepareReadyRanges(
  track: Pick<typeof tracks.$inferSelect, "readyRanges" | "sentRanges">,
  presence: FrameRange[],
  input: z.infer<typeof completionInputSchema>,
) {
  const targets = normalizeRanges(input.ranges ?? presence);
  if (!targets.length || subtractRanges(targets, presence).length)
    throw new RequestError(400, "Frame phải nằm trong phạm vi tồn tại của ID.");
  if (
    input.state === "draft" &&
    targets.some((range) =>
      track.sentRanges.some(
        (sent) => sent.start <= range.end && range.start <= sent.end,
      ),
    )
  )
    throw new RequestError(409, "Phần đã gửi QC không thể chuyển về chưa làm.");
  const readyRanges =
    input.state === "done"
      ? normalizeRanges([
          ...track.readyRanges,
          ...subtractRanges(targets, track.sentRanges),
        ])
      : subtractRanges(track.readyRanges, targets);
  if (
    readyRanges.length > 200 ||
    normalizeRanges([...readyRanges, ...track.sentRanges]).length > 200
  )
    throw new RequestError(
      400,
      "Tối đa 200 khoảng frame; hãy gộp các khoảng liền nhau.",
    );
  return readyRanges;
}

// The threshold counts whole IDs; an explicit send also includes partial work.
export async function readCompletedTracks(
  tx: DatabaseTransaction,
  userId: string,
  jobId: string,
  scope: "whole-ids" | "all-ready",
) {
  const access = await readJobAccess(tx, userId, jobId);
  if (!access.isAnnotator)
    throw new RequestError(
      403,
      "Chỉ Annotator được gán mới gửi các ID đã Done.",
    );
  const ready = await tx
    .select()
    .from(tracks)
    .where(
      and(
        eq(tracks.jobId, jobId),
        eq(tracks.annotationState, "done"),
        scope === "whole-ids" ? fullyAnnotated : undefined,
      ),
    )
    .orderBy(tracks.id);
  return {
    access,
    items: ready.map((track) => ({
      trackId: track.id,
      ranges: annotationProgressSchema.parse(track).readyRanges,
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
  const ready = await tx
    .select()
    .from(tracks)
    .where(and(eq(tracks.jobId, jobId), inArray(tracks.id, ids)));
  for (const track of ready) {
    const progress = annotationProgressSchema.parse(track);
    const sentRanges: FrameRange[] = normalizeRanges([
      ...progress.sentRanges,
      ...progress.readyRanges,
    ]);
    await tx
      .update(tracks)
      .set({
        sentRanges,
        readyRanges: [],
        annotationState: "submitted",
        revision: sql`${tracks.revision} + 1`,
      })
      .where(eq(tracks.id, track.id));
  }
}
