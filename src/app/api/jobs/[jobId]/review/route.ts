import { getJobReview } from "@/features/qc-matrix/server/job-read-service";
import { updateJobCell } from "@/features/qc-matrix/server/job-write-service";
import { readMutation, respond } from "@/shared/server/http";

type Context = RouteContext<"/api/jobs/[jobId]/review">;
export function GET(request: Request, context: Context) {
  const headers = request.headers;
  return respond(async () =>
    getJobReview(
      headers,
      (await context.params).jobId,
      Object.fromEntries(new URL(request.url).searchParams),
    ),
  );
}
export function PATCH(request: Request, context: Context) {
  return respond(async () =>
    updateJobCell(
      request.headers,
      (await context.params).jobId,
      await readMutation(request),
    ),
  );
}
