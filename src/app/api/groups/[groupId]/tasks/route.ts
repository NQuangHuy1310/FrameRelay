import { createTask, listTasks } from "@/features/jobs/server/task-service";
import { readMutation, respond } from "@/shared/server/http";

type Context = RouteContext<"/api/groups/[groupId]/tasks">;

export function GET(request: Request, context: Context) {
  const headers = request.headers;
  return respond(async () =>
    listTasks(headers, (await context.params).groupId),
  );
}

export function POST(request: Request, context: Context) {
  return respond(async () =>
    createTask(
      request.headers,
      (await context.params).groupId,
      await readMutation(request),
    ),
  );
}
