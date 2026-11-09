import { listNotifications } from "@/features/notifications/server/service";
import { respond } from "@/shared/server/http";

export function GET(request: Request) {
  const headers = request.headers;
  return respond(() =>
    listNotifications(
      headers,
      Object.fromEntries(new URL(request.url).searchParams),
    ),
  );
}
