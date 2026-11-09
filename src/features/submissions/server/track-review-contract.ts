import "server-only";
import { and, desc, eq, inArray, lte, gte } from "drizzle-orm";
import type { DatabaseTransaction } from "@/shared/server/db/types";
import { RequestError } from "@/shared/server/errors";
import { readJobAccess } from "@/features/jobs/server/access";
import { submissions, submissionRanges } from "./schema";

// Public contract for the most recent submission of each requested Track.
export async function readTrackSubmissions(
  tx: DatabaseTransaction,
  userId: string,
  jobId: string,
  ids: string[],
) {
  await readJobAccess(tx, userId, jobId);
  if (!ids.length) return [];
  return tx
    .selectDistinctOn([submissionRanges.trackId], {
      trackId: submissionRanges.trackId,
      submissionId: submissions.id,
      status: submissions.status,
    })
    .from(submissionRanges)
    .innerJoin(submissions, eq(submissions.id, submissionRanges.submissionId))
    .where(
      and(eq(submissions.jobId, jobId), inArray(submissionRanges.trackId, ids)),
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
  const [latest] = await readTrackSubmissions(tx, userId, jobId, [trackId]);
  if (!latest || latest.status !== "pending")
    throw new RequestError(409, "Lượt QC không còn mở để chỉnh sửa.");
  const [range] = await tx
    .select({ id: submissionRanges.id })
    .from(submissionRanges)
    .where(
      and(
        eq(submissionRanges.submissionId, latest.submissionId),
        eq(submissionRanges.trackId, trackId),
        lte(submissionRanges.frameStart, frame),
        gte(submissionRanges.frameEnd, frame),
      ),
    )
    .limit(1);
  if (!range)
    throw new RequestError(400, "Frame nằm ngoài phạm vi ID được gửi QC.");
  return latest;
}
