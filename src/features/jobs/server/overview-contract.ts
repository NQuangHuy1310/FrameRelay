import "server-only";
import { count, sql } from "drizzle-orm";
import { alias, type AnyPgColumn } from "drizzle-orm/pg-core";
import { getDatabase } from "@/shared/server/db";
import { jobAssignmentCondition } from "./access";
import { jobs } from "./schema";

// The caller must obtain userId from a verified session.
export function overviewJobCondition(userId: string, jobColumn: AnyPgColumn) {
  return sql`(
    exists (select 1 from jobs visible_job
      join groups g on g.id = visible_job.group_id
      join group_memberships m on m.group_id = g.id
      where visible_job.id = ${jobColumn}
        and m.user_id = ${userId} and g.owner_id = ${userId})
    or ${jobAssignmentCondition(userId, jobColumn, "annotator")}
    or ${jobAssignmentCondition(userId, jobColumn, "qc")}
  )`;
}

export async function readOverviewJobs(userId: string) {
  const visibleJobs = alias(jobs, "overview_jobs");
  return getDatabase()
    .select({ groupId: visibleJobs.groupId, jobs: count() })
    .from(visibleJobs)
    .where(overviewJobCondition(userId, visibleJobs.id))
    .groupBy(visibleJobs.groupId);
}
