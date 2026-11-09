import { listInbox } from "@/features/submissions/server/read-service";
import { respond } from "@/shared/server/http";

export function GET(request: Request) {
  const headers = request.headers;
  return respond(() =>
    listInbox(headers, Object.fromEntries(new URL(request.url).searchParams)),
  );
}
