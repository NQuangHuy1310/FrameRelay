import { updateTrackNote } from "@/features/jobs/server/track-note-service";
import { readMutation, respond } from "@/shared/server/http";

type Context = RouteContext<"/api/jobs/[jobId]/tracks/[trackId]/notes">;

export function PATCH(request: Request, context: Context) {
  return respond(async () => {
    const { jobId, trackId } = await context.params;
    return updateTrackNote(
      request.headers,
      jobId,
      trackId,
      await readMutation(request),
    );
  });
}
