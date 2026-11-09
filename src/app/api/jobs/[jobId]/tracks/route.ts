import {
  createTrack,
  getTrackPage,
} from "@/features/jobs/server/track-service";
import { readMutation, respond } from "@/shared/server/http";

type Context = RouteContext<"/api/jobs/[jobId]/tracks">;

export function GET(request: Request, context: Context) {
  const headers = request.headers;
  return respond(async () =>
    getTrackPage(
      headers,
      (await context.params).jobId,
      Object.fromEntries(new URL(request.url).searchParams),
    ),
  );
}

export function POST(request: Request, context: Context) {
  return respond(async () =>
    createTrack(
      request.headers,
      (await context.params).jobId,
      await readMutation(request),
    ),
  );
}
