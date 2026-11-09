import { createJob } from "@/features/jobs/server/service";
import { listJobs } from "@/features/jobs/server/read-service";
import { readMutation, respond } from "@/shared/server/http";

type Context = RouteContext<"/api/groups/[groupId]/jobs">;

export function GET(request: Request, context: Context) {
  const headers = request.headers;
  return respond(async () => listJobs(headers, (await context.params).groupId));
}

export function POST(request: Request, context: Context) {
  return respond(async () =>
    createJob(
      request.headers,
      (await context.params).groupId,
      await readMutation(request),
    ),
  );
}
