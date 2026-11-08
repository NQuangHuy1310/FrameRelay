import { getGroup } from "@/features/groups/server/service";
import { respond } from "@/shared/server/http";

export function GET(request: Request, context: RouteContext<"/api/groups/[groupId]">) {
  return respond(async () => getGroup(request.headers, (await context.params).groupId));
}
