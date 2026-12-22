import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import type { DatabaseTransaction } from "@/shared/server/db/types";
import { trackNoteSchema } from "../note-schemas";
import { readJobAccess } from "./access";
import { trackNotes, tracks } from "./schema";

// Caller passes a bounded authorized page, never an entire Job.
export async function readTrackNotes(
  tx: DatabaseTransaction,
  userId: string,
  jobId: string,
  ids: string[],
) {
  await readJobAccess(tx, userId, jobId);
  if (!ids.length) return [];
  const rows = await tx
    .select({
      trackId: trackNotes.trackId,
      role: trackNotes.role,
      content: trackNotes.content,
      revision: trackNotes.revision,
    })
    .from(trackNotes)
    .innerJoin(tracks, eq(tracks.id, trackNotes.trackId))
    .where(and(eq(tracks.jobId, jobId), inArray(tracks.id, ids)))
    .limit(100);
  return rows.map((row) => trackNoteSchema.parse(row));
}
