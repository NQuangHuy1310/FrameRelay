import { getOverview } from "@/features/overview/server/read-service";
import { respond } from "@/shared/server/http";

export function GET(request: Request) {
  const headers = request.headers;
  return respond(() => getOverview(headers));
}
