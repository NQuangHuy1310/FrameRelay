import { getNotificationItem } from "@/app/notification-feed";
import { respond } from "@/shared/server/http";
export async function GET(
  request: Request,
  { params }: RouteContext<"/api/notifications/[notificationId]">,
) {
  const headers = request.headers;
  const { notificationId } = await params;
  return respond(() => getNotificationItem(headers, notificationId));
}
