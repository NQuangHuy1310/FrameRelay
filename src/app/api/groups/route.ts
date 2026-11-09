import { createGroup, listGroups } from "@/features/groups/server/service";
import { readMutation, respond } from "@/shared/server/http";

export function GET(request: Request) {
  const headers = request.headers;
  return respond(() => listGroups(headers));
}

export function POST(request: Request) {
  return respond(async () =>
    createGroup(request.headers, await readMutation(request)),
  );
}
