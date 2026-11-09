import { getGroup } from "@/features/groups/server/service";
import { listJobs } from "@/features/jobs/server/read-service";
import { respond } from "@/shared/server/http";

export function GET(
  request: Request,
  context: RouteContext<"/api/groups/[groupId]">,
) {
  const headers = request.headers;
  return respond(async () => {
    const { groupId } = await context.params;
    const [group, jobs] = await Promise.all([
      getGroup(headers, groupId),
      listJobs(headers, groupId),
    ]);
    return {
      ...group,
      members: group.members.map((member) => ({
        ...member,
        jobs: jobs.flatMap((job) => {
          const role =
            job.annotatorMembershipId === member.id
              ? "Annotator"
              : job.qcMembershipId === member.id
                ? "QC"
                : null;
          if (!role) return [];
          return [
            {
              id: job.id,
              name: job.name,
              taskName: job.taskName,
              frameStart: job.frameStart,
              frameEnd: job.frameEnd,
              role,
            },
          ];
        }),
      })),
    };
  });
}
