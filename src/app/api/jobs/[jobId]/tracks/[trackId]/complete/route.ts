import { completeTrack } from "@/features/submissions/server/track-workflow";
import { readMutation, respond } from "@/shared/server/http";

type Context = RouteContext<"/api/jobs/[jobId]/tracks/[trackId]/complete">;

export function POST(request: Request, context: Context) {
  return respond(async () => {
    const { jobId, trackId } = await context.params;
    return completeTrack(
      request.headers,
      jobId,
      trackId,
      await readMutation(request),
    );
  });
}
