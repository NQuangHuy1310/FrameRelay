import { getJob } from "@/features/jobs/server/read-service";
import { respond } from "@/shared/server/http";

export function GET(request: Request, context: RouteContext<"/api/jobs/[jobId]">) {
  return respond(async () => getJob(request.headers, (await context.params).jobId));
}
