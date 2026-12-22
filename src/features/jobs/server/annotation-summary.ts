import "server-only";
import { eq, sql } from "drizzle-orm";
import type { DatabaseTransaction } from "@/shared/server/db/types";
import { tracks, trackRanges } from "./schema";

const presence = sql`(select range_agg(int8range(${trackRanges.frameStart}::bigint, ${trackRanges.frameEnd}::bigint + 1))
  from ${trackRanges} where ${trackRanges.trackId} = ${tracks.id})`;
const annotated = sql`coalesce((select range_agg(int8range((r->>'start')::bigint, (r->>'end')::bigint + 1))
  from jsonb_array_elements(${tracks.readyRanges} || ${tracks.sentRanges}) r), '{}'::int8multirange)`;
// True when ready and sent frames together cover every frame of the ID.
export const fullyAnnotated = sql<boolean>`(${presence} is not null and ${presence} <@ ${annotated})`;

// Caller has authorized Job access. Aggregate ranges rather than expanding frames.
export async function readAnnotationSummary(
  tx: DatabaseTransaction,
  jobId: string,
  objectCount: number | null,
) {
  const [summary] = await tx
    .select({
      totalTracks: sql<number>`count(*)::int`,
      defaultTracks: sql<number>`count(*) filter (where case when ${tracks.trackKey} ~ '^[1-9][0-9]*$'
      then ${tracks.trackKey}::numeric <= ${objectCount ?? 0} else false end)::int`,
      completedCount: sql<number>`count(*) filter (where ${fullyAnnotated})::int`,
    })
    .from(tracks)
    .where(eq(tracks.jobId, jobId));
  return {
    total: summary.totalTracks + (objectCount ?? 0) - summary.defaultTracks,
    completed: summary.completedCount,
  };
}
