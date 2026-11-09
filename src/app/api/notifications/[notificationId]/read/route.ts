import { markNotificationRead } from "@/features/notifications/server/service";
import { readMutation, respond } from "@/shared/server/http";

export function POST(
  request: Request,
  context: RouteContext<"/api/notifications/[notificationId]/read">,
) {
  return respond(async () => {
    await readMutation(request);
    return markNotificationRead(
      request.headers,
      (await context.params).notificationId,
    );
  });
}
