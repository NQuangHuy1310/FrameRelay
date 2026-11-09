import "server-only";
import { and, desc, eq, inArray, lte, gte } from "drizzle-orm";
import type { DatabaseTransaction } from "@/shared/server/db/types";
import { RequestError } from "@/shared/server/errors";
import { readJobAccess } from "@/features/jobs/server/access";
import { submissions, submissionRanges } from "./schema";

// Public contract for submitted ranges of each requested Track.
export async function readTrackSubmissions(
  tx: DatabaseTransaction,
  userId: string,
  jobId: string,
  ids: string[],
  window?: { startFrame: number; endFrame: number },
) {
  await readJobAccess(tx, userId, jobId);
  if (!ids.length) return [];
  return tx
    .select({
      trackId: submissionRanges.trackId,
      submissionId: submissions.id,
      status: submissions.status,
    })
    .from(submissionRanges)
    .innerJoin(submissions, eq(submissions.id, submissionRanges.submissionId))
    .where(
      and(
        eq(submissions.jobId, jobId),
        inArray(submissionRanges.trackId, ids),
        window ? lte(submissionRanges.frameStart, window.endFrame) : undefined,
        window ? gte(submissionRanges.frameEnd, window.startFrame) : undefined,
      ),
    )
    .orderBy(
      submissionRanges.trackId,
      desc(submissions.createdAt),
      desc(submissions.id),
    );
}

export async function requireTrackReview(
  tx: DatabaseTransaction,
  userId: string,
  jobId: string,
  trackId: string,
  frame: number,
) {
  await readJobAccess(tx, userId, jobId);
  const [range] = await tx
    .select({ submissionId: submissions.id, status: submissions.status })
    .from(submissionRanges)
    .innerJoin(submissions, eq(submissions.id, submissionRanges.submissionId))
    .where(
      and(
        eq(submissions.jobId, jobId),
        eq(submissions.status, "pending"),
        eq(submissionRanges.trackId, trackId),
        lte(submissionRanges.frameStart, frame),
        gte(submissionRanges.frameEnd, frame),
      ),
    )
    .orderBy(desc(submissions.createdAt), desc(submissions.id))
    .limit(1);
  if (!range)
    throw new RequestError(400, "Frame nằm ngoài phạm vi ID được gửi QC.");
  return range;
}
