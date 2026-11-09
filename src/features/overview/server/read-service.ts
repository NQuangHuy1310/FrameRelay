import "server-only";
import { requireSession } from "@/features/auth/server/session";
import { readOverviewGroups } from "@/features/groups/server/overview-contract";
import { readOverviewJobs } from "@/features/jobs/server/overview-contract";
import { readOverviewSubmissions } from "@/features/submissions/server/overview-contract";
import { overviewSchema } from "../schemas";

export async function getOverview(headers: Headers) {
  const { user } = await requireSession(headers);
  const [groups, jobs, submissions] = await Promise.all([
    readOverviewGroups(user.id),
    readOverviewJobs(user.id),
    readOverviewSubmissions(user.id),
  ]);
  const jobCounts = new Map(jobs.map((row) => [row.groupId, row.jobs]));
  const submissionCounts = new Map(
    submissions.map((row) => [row.groupId, row]),
  );
  return overviewSchema.parse({
    people: groups[0]?.totalPeople ?? 0,
    groups: groups.map((group) => {
      const counts = submissionCounts.get(group.id);

      return {
        id: group.id,
        name: group.name,
        people: group.people,
        jobs: jobCounts.get(group.id) ?? 0,
        pending: counts?.pending ?? 0,
        feedback: counts?.feedback ?? 0,
        reviewed: counts?.reviewed ?? 0,
      };
    }),
  });
}
