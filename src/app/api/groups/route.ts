import { createGroup, listGroups } from "@/features/groups/server/service";
import { readMutation, respond } from "@/shared/server/http";

export function GET(request: Request) {
  return respond(() => listGroups(request.headers));
}

export function POST(request: Request) {
  return respond(async () => createGroup(request.headers, await readMutation(request)));
}
