import "server-only";
import { and, eq } from "drizzle-orm";
import type { DatabaseTransaction } from "@/shared/server/db/types";
import { tracks, trackRanges } from "./schema";

// Caller has authorized the Job and validated its window and cursor.
export async function prepareObjectPage(
  tx: DatabaseTransaction,
  job: {
    id: string;
    objectCount: number | null;
    frameStart: number;
    frameEnd: number;
  },
  afterKey: string | undefined,
  limit: number,
) {
  if (!job.objectCount) return;
  const after = afterKey && /^\d+$/.test(afterKey) ? Number(afterKey) : 0;
  if (afterKey && !/^\d+$/.test(afterKey)) return;
  const end = Math.min(job.objectCount, after + limit + 1);
  if (end <= after) return;
  const created = await tx
    .insert(tracks)
    .values(
      Array.from({ length: end - after }, (_, index) => ({
        jobId: job.id,
        trackKey: String(after + index + 1),
      })),
    )
    .onConflictDoNothing({ target: [tracks.jobId, tracks.trackKey] })
    .returning({ id: tracks.id });
  if (created.length)
    await tx.insert(trackRanges).values(
      created.map(({ id }) => ({
        trackId: id,
        frameStart: job.frameStart,
        frameEnd: job.frameEnd,
      })),
    );
}

export async function readObjectCursor(
  tx: DatabaseTransaction,
  jobId: string,
  id: string,
) {
  const [cursor] = await tx
    .select()
    .from(tracks)
    .where(and(eq(tracks.jobId, jobId), eq(tracks.id, id)));
  return cursor;
}
