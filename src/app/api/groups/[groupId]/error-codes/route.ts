import { getErrorCatalog } from "@/features/groups/server/error-catalog";
import { respond } from "@/shared/server/http";

export function GET(
  request: Request,
  context: RouteContext<"/api/groups/[groupId]/error-codes">,
) {
  const headers = request.headers;
  return respond(async () =>
    getErrorCatalog(headers, (await context.params).groupId),
  );
}
