import { listMemberOptions } from "@/features/groups/server/member-options";
import { respond } from "@/shared/server/http";

export function GET(request: Request) {
  const headers = request.headers;
  return respond(() => listMemberOptions(headers));
}
