import "server-only";
import { z } from "zod";
import { getSubmission } from "@/features/submissions/server/read-service";
import { readWorkPredecessor } from "@/features/jobs/server/work-queue-contract";
import type { MatrixTarget } from "@/features/jobs/matrix-target";
import { RequestError } from "@/shared/server/errors";
import { getWorkQueue } from "./work-queue";

export async function resolveJobWorkTarget(
  headers: Headers,
  jobId: string,
  input: Record<string, string | string[] | undefined>,
): Promise<MatrixTarget | undefined> {
  const query = z
    .object({
      work: z.enum(["qc", "fix"]).optional(),
      submission: z.uuid().optional(),
    })
    .parse(input);
  if (query.work) {
    const queue = await getWorkQueue(headers, {
      jobId,
      mode: query.work,
      limit: 1,
    });
    return queue.items[0]?.target ?? undefined;
  }
  if (!query.submission) return undefined;
  const detail = await getSubmission(headers, query.submission);
  if (detail.submission.jobId !== jobId)
    throw new RequestError(404, "Không tìm thấy phạm vi lượt gửi trong Job.");
  const item = detail.items[0];
  if (!item?.ranges[0]) return undefined;
  return {
    trackId: item.trackId,
    frame: item.ranges[0].start,
    afterTrackId: await readWorkPredecessor(headers, jobId, item.trackId),
  };
}
