import { createSubmission } from "@/features/submissions/server/service";
import { readMutation, respond } from "@/shared/server/http";

export function POST(request: Request, context: RouteContext<"/api/jobs/[jobId]/submissions">) {
  return respond(async () => createSubmission(request.headers, (await context.params).jobId, await readMutation(request)));
}
