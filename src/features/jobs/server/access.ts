import "server-only";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { requireSession } from "@/features/auth/server/session";
import {
  currentRoleCondition,
  readMembership,
  type GroupTransaction,
} from "@/features/groups/server/access";
import { getDatabase } from "@/shared/server/db";
import { RequestError } from "@/shared/server/errors";
import { jobs } from "./schema";

export async function getJobAccess(headers: Headers, input: unknown) {
  const { user } = await requireSession(headers);
  return readJobAccess(getDatabase(), user.id, z.uuid().parse(input));
}

export async function readJobAccess(
  database: ReturnType<typeof getDatabase> | GroupTransaction,
  userId: string,
  jobId: string,
) {
  const [job] = await database.select().from(jobs).where(eq(jobs.id, jobId));
  if (!job) throw new RequestError(404, "Không tìm thấy Job.");
  const member = await readMembership(database, job.groupId, userId);
  const isAnnotator =
    member.id === job.annotatorMembershipId && member.annotator;
  const isQc = member.id === job.qcMembershipId && member.qc;
  if (!member.isOwner && !isAnnotator && !isQc)
    throw new RequestError(
      404,
      "Không tìm thấy Job hoặc bạn không được phân công.",
    );
  return { job, isOwner: member.isOwner, isAnnotator, isQc, userId };
}

export async function lockJob(
  tx: GroupTransaction,
  userId: string,
  jobId: string,
) {
  await readJobAccess(tx, userId, jobId);
  await tx
    .select({ id: jobs.id })
    .from(jobs)
    .where(eq(jobs.id, jobId))
    .for("update");
  return readJobAccess(tx, userId, jobId);
}

export function jobAssignmentCondition(
  userId: string,
  jobColumn: import("drizzle-orm/pg-core").AnyPgColumn,
  role: "annotator" | "qc",
) {
  const memberColumn =
    role === "qc" ? jobs.qcMembershipId : jobs.annotatorMembershipId;
  return sql`exists (select 1 from ${jobs} where ${jobs.id} = ${jobColumn}
    and ${currentRoleCondition(userId, jobs.groupId, memberColumn, role)})`;
}
