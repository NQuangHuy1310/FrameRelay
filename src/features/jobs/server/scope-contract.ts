import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import type { GroupTransaction } from "@/features/groups/server/access";
import { RequestError } from "@/shared/server/errors";
import { readJobAccess } from "./access";
import { tracks, trackRanges } from "./schema";

// The caller supplies the actor from a verified session and owns the transaction.
export async function readJobScope(
  tx: GroupTransaction,
  userId: string,
  jobId: string,
  inputIds: unknown,
) {
  const ids = z.array(z.uuid()).min(1).max(50).parse(inputIds);
  const access = await readJobAccess(tx, userId, z.uuid().parse(jobId));
  const rows = await tx
    .select({ id: tracks.id })
    .from(tracks)
    .where(and(eq(tracks.jobId, jobId), inArray(tracks.id, ids)));
  if (new Set(ids).size !== ids.length || rows.length !== ids.length) {
    throw new RequestError(400, "Track không hợp lệ hoặc không thuộc Job.");
  }
  const ranges = await tx
    .select()
    .from(trackRanges)
    .where(inArray(trackRanges.trackId, ids))
    .orderBy(trackRanges.frameStart);
  return {
    ...access,
    tracks: rows.map((track) => ({
      id: track.id,
      ranges: ranges
        .filter((range) => range.trackId === track.id)
        .map((range) => ({ start: range.frameStart, end: range.frameEnd })),
    })),
  };
}
