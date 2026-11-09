import { listJobSubmissions } from "@/features/submissions/server/read-service";
import { createSubmission } from "@/features/submissions/server/service";
import { readMutation, respond } from "@/shared/server/http";

export function POST(
  request: Request,
  context: RouteContext<"/api/jobs/[jobId]/submissions">,
) {
  return respond(async () =>
    createSubmission(
      request.headers,
      (await context.params).jobId,
      await readMutation(request),
    ),
  );
}

export function GET(
  request: Request,
  context: RouteContext<"/api/jobs/[jobId]/submissions">,
) {
  const headers = request.headers;
  return respond(async () =>
    listJobSubmissions(
      headers,
      (await context.params).jobId,
      Object.fromEntries(new URL(request.url).searchParams),
    ),
  );
}
