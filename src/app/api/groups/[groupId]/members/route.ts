import { addMember } from "@/features/groups/server/membership-service";
import { readMutation, respond } from "@/shared/server/http";

export function POST(
  request: Request,
  context: RouteContext<"/api/groups/[groupId]/members">,
) {
  return respond(async () =>
    addMember(
      request.headers,
      (await context.params).groupId,
      await readMutation(request),
    ),
  );
}
