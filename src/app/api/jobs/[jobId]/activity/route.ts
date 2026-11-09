import { listJobActivity } from "@/features/activity/server/read-service";
import { respond } from "@/shared/server/http";

type Context = RouteContext<"/api/jobs/[jobId]/activity">;

export function GET(request: Request, context: Context) {
  const headers = request.headers;
  return respond(async () =>
    listJobActivity(
      headers,
      (await context.params).jobId,
      Object.fromEntries(new URL(request.url).searchParams),
    ),
  );
}
