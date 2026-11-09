import { getSubmission } from "@/features/submissions/server/read-service";
import { respond } from "@/shared/server/http";

export function GET(
  request: Request,
  context: RouteContext<"/api/submissions/[submissionId]">,
) {
  const headers = request.headers;
  return respond(async () =>
    getSubmission(headers, (await context.params).submissionId),
  );
}
