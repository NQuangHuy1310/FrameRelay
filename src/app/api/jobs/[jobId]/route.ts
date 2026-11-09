import { getJob } from "@/features/jobs/server/read-service";
import { respond } from "@/shared/server/http";

export function GET(
  request: Request,
  context: RouteContext<"/api/jobs/[jobId]">,
) {
  const headers = request.headers;
  return respond(async () => getJob(headers, (await context.params).jobId));
}
