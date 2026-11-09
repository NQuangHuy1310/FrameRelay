import "server-only";
import { and, eq, gte, lte, or } from "drizzle-orm";
import type { DatabaseTransaction } from "@/shared/server/db/types";
import { RequestError } from "@/shared/server/errors";
import { containsRange } from "@/features/jobs/ranges";
import type { readJobScope } from "@/features/jobs/server/scope-contract";
import type { normalizeItems } from "../schemas";
import { submissions, submissionRanges } from "./schema";

type Items = ReturnType<typeof normalizeItems>;

export function validateTrackRanges(
  scope: Awaited<ReturnType<typeof readJobScope>>,
  items: Items,
) {
  for (const item of items) {
    const track = scope.tracks.find((track) => track.id === item.trackId);
    if (
      !track ||
      item.ranges.some((range) => !containsRange(track.ranges, range))
    ) {
      throw new RequestError(
        400,
        "Range gửi QC phải nằm trong phần Track tồn tại, không vượt qua khoảng trống.",
      );
    }
  }
}

export async function rejectPendingOverlap(
  tx: DatabaseTransaction,
  jobId: string,
  items: Items,
) {
  const conditions = items.flatMap((item) =>
    item.ranges.map((range) =>
      and(
        eq(submissionRanges.trackId, item.trackId),
        lte(submissionRanges.frameStart, range.end),
        gte(submissionRanges.frameEnd, range.start),
      ),
    ),
  );
  const [overlap] = await tx
    .select({
      start: submissionRanges.frameStart,
      end: submissionRanges.frameEnd,
    })
    .from(submissionRanges)
    .innerJoin(submissions, eq(submissions.id, submissionRanges.submissionId))
    .where(
      and(
        eq(submissionRanges.jobId, jobId),
        eq(submissions.status, "pending"),
        or(...conditions),
      ),
    )
    .limit(1);
  if (overlap)
    throw new RequestError(
      409,
      `Phần Track/frame ${overlap.start}–${overlap.end} đang chờ QC. Hãy gửi riêng phần mới.`,
    );
}
