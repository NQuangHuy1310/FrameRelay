import { openNotificationStream } from "@/features/notifications/server/stream";
import { respond } from "@/shared/server/http";

export async function GET(request: Request) {
  const headers = request.headers;
  // Reading the request keeps this endpoint outside prerendering.
  void headers;
  try {
    return await openNotificationStream(request);
  } catch (error) {
    return respond(async () => {
      throw error;
    });
  }
}
