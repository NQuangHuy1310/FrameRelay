import { getNotificationFeed } from "@/app/notification-feed";
import { respond } from "@/shared/server/http";

export function GET(request: Request) {
  const headers = request.headers;
  return respond(() =>
    getNotificationFeed(
      headers,
      Object.fromEntries(new URL(request.url).searchParams),
    ),
  );
}
