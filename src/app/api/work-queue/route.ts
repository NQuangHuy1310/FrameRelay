import { getWorkQueue } from "@/app/work-queue";
import { respond } from "@/shared/server/http";

export function GET(request: Request) {
  const headers = request.headers;
  return respond(() =>
    getWorkQueue(
      headers,
      Object.fromEntries(new URL(request.url).searchParams),
    ),
  );
}
