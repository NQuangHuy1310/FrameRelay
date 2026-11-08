import "server-only";
import { and, eq, or } from "drizzle-orm";
import { requireGroupAccess } from "@/features/groups/server/access";
import { getAssignmentPeople } from "@/features/groups/server/assignment-contract";
import { getDatabase } from "@/shared/server/db";
import { getJobAccess } from "./access";
import { jobs } from "./schema";

export async function listJobs(headers: Headers, groupId: unknown) {
  const access = await requireGroupAccess(headers, groupId);
  return getDatabase().select({ id: jobs.id, name: jobs.name, frameStart: jobs.frameStart, frameEnd: jobs.frameEnd })
    .from(jobs).where(and(eq(jobs.groupId, access.groupId), access.isOwner ? undefined : or(
      eq(jobs.annotatorMembershipId, access.id), eq(jobs.qcMembershipId, access.id),
    ))).orderBy(jobs.createdAt, jobs.id);
}

export async function getJob(headers: Headers, jobId: unknown) {
  const access = await getJobAccess(headers, jobId);
  const people = await getAssignmentPeople(headers, access.job.groupId, [access.job.annotatorMembershipId, access.job.qcMembershipId]);
  return { ...access, people };
}
