import { sendCompletedTracks } from "@/features/submissions/server/track-workflow";
import { readMutation, respond } from "@/shared/server/http";

type Context = RouteContext<"/api/jobs/[jobId]/send-completed">;

export function POST(request: Request, context: Context) {
  return respond(async () => {
    const { jobId } = await context.params;
    return sendCompletedTracks(
      request.headers,
      jobId,
      await readMutation(request),
    );
  });
}
