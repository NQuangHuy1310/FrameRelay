import {
  changeMemberRoles,
  removeMember,
} from "@/features/groups/server/membership-service";
import { readMutation, respond } from "@/shared/server/http";

type Context = RouteContext<"/api/groups/[groupId]/members/[memberId]">;

export function PATCH(request: Request, context: Context) {
  return respond(async () => {
    const { groupId, memberId } = await context.params;
    return changeMemberRoles(
      request.headers,
      groupId,
      memberId,
      await readMutation(request),
    );
  });
}

export function DELETE(request: Request, context: Context) {
  return respond(async () => {
    await readMutation(request);
    const { groupId, memberId } = await context.params;
    return removeMember(request.headers, groupId, memberId);
  });
}
