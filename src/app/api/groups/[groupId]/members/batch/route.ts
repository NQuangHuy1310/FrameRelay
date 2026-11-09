import { addMembers } from "@/features/groups/server/add-members-service";
import { readMutation, respond } from "@/shared/server/http";

export function POST(
  request: Request,
  context: RouteContext<"/api/groups/[groupId]/members/batch">,
) {
  return respond(async () =>
    addMembers(
      request.headers,
      (await context.params).groupId,
      await readMutation(request),
    ),
  );
}
