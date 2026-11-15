import "server-only";
import { sql } from "drizzle-orm";
import { jobs, tracks, trackRanges } from "./schema";
import { getJobAccess } from "./access";
import { alias } from "drizzle-orm/pg-core";
import { currentRoleCondition } from "@/features/groups/server/access";
import { groups, memberships } from "@/features/groups/assignment-schema";
import { authUser } from "@/features/auth/identity-schema";

// Public SQL contract: only current assignees, independent of group ownership.
export function assignedWorkJobs(userId: string) {
  const j = alias(jobs, "j");
  const qc = currentRoleCondition(userId, j.groupId, j.qcMembershipId, "qc");
  const annotator = currentRoleCondition(
    userId,
    j.groupId,
    j.annotatorMembershipId,
    "annotator",
  );
  return sql`select j.id, j.group_id, j.task_id, j.name,
    g.name as group_name, t.name as task_name,
    a.name as annotator_name, q.name as qc_name,
    ${qc} as is_qc,
    ${annotator} as is_annotator
    from ${jobs} j
    join tasks t on t.id = j.task_id
    join ${groups} g on g.id = j.group_id
    join ${memberships} am on am.id = j.annotator_membership_id
    join ${memberships} qm on qm.id = j.qc_membership_id
    join ${authUser} a on a.id = am.user_id
    join ${authUser} q on q.id = qm.user_id
    where (${qc}
      or ${annotator})`;
}

// Scope clipping never enumerates frames; caller supplies submitted intervals.
export const workPresenceSql = sql`select r.job_id, r.submission_id, r.track_id,
  greatest(r.frame_start, p.frame_start) as frame_start,
  least(r.frame_end, p.frame_end) as frame_end, r.created_at
  from submitted_work r join ${trackRanges} p on p.track_id = r.track_id
  join ${tracks} tr on tr.id = r.track_id and tr.job_id = r.job_id
  where p.frame_start <= r.frame_end and p.frame_end >= r.frame_start
    and jsonb_array_length(tr.sent_ranges) > 0`;

export const workPredecessorSql = sql`select previous.id from ${tracks} previous
  join ${tracks} target on target.id = w.track_id
  where previous.job_id = target.job_id and
  (case when previous.track_key ~ '^[1-9][0-9]*$' then length(previous.track_key) else 2147483647 end, previous.track_key, previous.id)
  < (case when target.track_key ~ '^[1-9][0-9]*$' then length(target.track_key) else 2147483647 end, target.track_key, target.id)
  order by case when previous.track_key ~ '^[1-9][0-9]*$' then length(previous.track_key) else 2147483647 end desc, previous.track_key desc, previous.id desc limit 1`;

export async function readWorkPredecessor(
  headers: Headers,
  jobId: string,
  trackId: string,
) {
  await getJobAccess(headers, jobId);
  const { getDatabase } = await import("@/shared/server/db");
  const result = await getDatabase()
    .execute(sql`select (${workPredecessorSql}) as id
    from (select ${trackId}::uuid as track_id) w
    where exists(select 1 from ${tracks} t where t.id = w.track_id and t.job_id = ${jobId}::uuid)`);
  return (result.rows[0]?.id as string | null | undefined) ?? null;
}
