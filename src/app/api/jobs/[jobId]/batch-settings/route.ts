import { setJobBatchSettings } from "@/features/submissions/server/track-workflow";
import { readMutation, respond } from "@/shared/server/http";

type Context = RouteContext<"/api/jobs/[jobId]/batch-settings">;

export function PATCH(request: Request, context: Context) {
  return respond(async () => {
    const { jobId } = await context.params;
    return setJobBatchSettings(
      request.headers,
      jobId,
      await readMutation(request),
    );
  });
}
