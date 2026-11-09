import { getMatrixRegion } from "@/features/qc-matrix/server/read-service";
import { respond } from "@/shared/server/http";

export function GET(
  request: Request,
  context: RouteContext<"/api/submissions/[submissionId]/matrix">,
) {
  const headers = request.headers;
  const params = new URL(request.url).searchParams;
  const query = Object.fromEntries(
    [...params.keys()].map((key) => {
      const values = params.getAll(key);
      return [key, values.length === 1 ? values[0] : values];
    }),
  );
  return respond(async () =>
    getMatrixRegion(headers, (await context.params).submissionId, query),
  );
}
