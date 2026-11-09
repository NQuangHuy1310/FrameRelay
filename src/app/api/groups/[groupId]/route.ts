import { getGroup } from "@/features/groups/server/service";
import { respond } from "@/shared/server/http";

export function GET(
  request: Request,
  context: RouteContext<"/api/groups/[groupId]">,
) {
  const headers = request.headers;
  return respond(async () => getGroup(headers, (await context.params).groupId));
}
