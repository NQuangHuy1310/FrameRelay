import "server-only";
import { and, eq, or } from "drizzle-orm";
import { requireGroupAccess } from "@/features/groups/server/access";
import { getAssignmentPeople } from "@/features/groups/server/assignment-contract";
import { getDatabase } from "@/shared/server/db";
import { getJobAccess } from "./access";
import { jobs, tasks } from "./schema";

export async function listJobs(headers: Headers, groupId: unknown) {
  const access = await requireGroupAccess(headers, groupId);
  if (!access.isOwner && !access.annotator && !access.qc) return [];
  return getDatabase()
    .select({
      id: jobs.id,
      taskId: jobs.taskId,
      taskName: tasks.name,
      annotatorMembershipId: jobs.annotatorMembershipId,
      qcMembershipId: jobs.qcMembershipId,
      name: jobs.name,
      frameStart: jobs.frameStart,
      frameEnd: jobs.frameEnd,
      objectCount: jobs.objectCount,
    })
    .from(jobs)
    .innerJoin(
      tasks,
      and(eq(tasks.id, jobs.taskId), eq(tasks.groupId, jobs.groupId)),
    )
    .where(
      and(
        eq(jobs.groupId, access.groupId),
        access.isOwner
          ? undefined
          : or(
              access.annotator
                ? eq(jobs.annotatorMembershipId, access.id)
                : undefined,
              access.qc ? eq(jobs.qcMembershipId, access.id) : undefined,
            ),
      ),
    )
    .orderBy(jobs.createdAt, jobs.id);
}

export async function getJob(headers: Headers, jobId: unknown) {
  const access = await getJobAccess(headers, jobId);
  const people = await getAssignmentPeople(headers, access.job.groupId, [
    access.job.annotatorMembershipId,
    access.job.qcMembershipId,
  ]);
  const [task] = await getDatabase()
    .select({ name: tasks.name })
    .from(tasks)
    .where(
      and(
        eq(tasks.id, access.job.taskId),
        eq(tasks.groupId, access.job.groupId),
      ),
    );
  return { ...access, people, taskName: task.name };
}
