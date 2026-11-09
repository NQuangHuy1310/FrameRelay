import "server-only";
import { and, eq, gt, inArray } from "drizzle-orm";
import { z } from "zod";
import { requireSession } from "@/features/auth/server/session";
import { getDatabase } from "@/shared/server/db";
import { RequestError } from "@/shared/server/errors";
import { createTrackSchema, trackPageQuerySchema } from "../schemas";
import { normalizeRanges } from "../ranges";
import { getJobAccess, readJobAccess } from "./access";
import { recordActivity } from "@/features/activity/server/write-contract";
import { jobs, tracks, trackRanges } from "./schema";

export async function createTrack(
  headers: Headers,
  inputJob: unknown,
  input: unknown,
) {
  const { user } = await requireSession(headers);
  const jobId = z.uuid().parse(inputJob);
  const values = createTrackSchema.parse(input);
  const ranges = normalizeRanges(values.ranges);
  return getDatabase().transaction(async (tx) => {
    await tx
      .select({ id: jobs.id })
      .from(jobs)
      .where(eq(jobs.id, jobId))
      .for("update");
    const access = await readJobAccess(tx, user.id, jobId);
    if (!access.isAnnotator)
      throw new RequestError(403, "Chỉ Annotator được gán mới khai báo Track.");
    if (
      ranges.some(
        (range) =>
          range.start < access.job.frameStart ||
          range.end > access.job.frameEnd,
      )
    ) {
      throw new RequestError(
        400,
        "Range của Track phải nằm trong giới hạn Job.",
      );
    }
    if (
      access.job.objectCount &&
      /^\d+$/.test(values.trackKey) &&
      Number(values.trackKey) > access.job.objectCount
    ) {
      const key = Number(values.trackKey);
      if (key !== access.job.objectCount + 1 || key > 2147483647)
        throw new RequestError(
          409,
          "ID số phải nối tiếp số lượng hiện tại. Hãy tải lại Job.",
        );
      await tx.update(jobs).set({ objectCount: key }).where(eq(jobs.id, jobId));
    }
    const [track] = await tx
      .insert(tracks)
      .values({ jobId, trackKey: values.trackKey, className: values.className })
      .onConflictDoNothing()
      .returning();
    if (!track) throw new RequestError(409, "Track ID đã tồn tại trong Job.");
    await tx.insert(trackRanges).values(
      ranges.map((range) => ({
        trackId: track.id,
        frameStart: range.start,
        frameEnd: range.end,
      })),
    );
    await recordActivity(tx, {
      groupId: access.job.groupId,
      jobId,
      actorId: user.id,
      subjectId: track.id,
      action: "track.created",
      before: null,
      after: { trackKey: track.trackKey, ranges },
    });
    return { ...track, ranges };
  });
}

export async function getTrackPage(
  headers: Headers,
  inputJob: unknown,
  inputQuery: unknown,
) {
  const { job } = await getJobAccess(headers, inputJob);
  const query = trackPageQuerySchema.parse(inputQuery);
  const page = await getDatabase()
    .select()
    .from(tracks)
    .where(
      and(
        eq(tracks.jobId, job.id),
        query.after ? gt(tracks.id, query.after) : undefined,
      ),
    )
    .orderBy(tracks.id)
    .limit(query.limit + 1);
  const visible = page.slice(0, query.limit);
  const ranges = visible.length
    ? await getDatabase()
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
  return {
    tracks: visible.map((track) => ({
      ...track,
      ranges: ranges
        .filter((range) => range.trackId === track.id)
        .map((range) => ({ start: range.frameStart, end: range.frameEnd })),
    })),
    next: page.length > query.limit ? visible.at(-1)!.id : null,
  };
}
