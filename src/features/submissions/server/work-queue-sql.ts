import "server-only";
import { sql, type SQL } from "drizzle-orm";
import {
  assignedWorkJobs,
  workPresenceSql,
  workPredecessorSql,
} from "@/features/jobs/server/work-queue-contract";
import type { WorkQueueQuery } from "../work-queue-schemas";

export function queueCtes(userId: string, query: WorkQueueQuery, summary: SQL) {
  return sql`with assigned_jobs as (${assignedWorkJobs(userId)}),
    scoped_jobs as (select * from assigned_jobs where
      strpos(lower(name || ' ' || task_name || ' ' || group_name), lower(${query.search})) > 0
      and strpos(lower(group_name), lower(${query.group})) > 0
      and strpos(lower(task_name), lower(${query.task})) > 0
      ${query.jobId ? sql`and id = ${query.jobId}::uuid` : sql``}),
    submitted_work as (
      select r.*, s.created_at from submission_ranges r
      join submissions s on s.id = r.submission_id
      join scoped_jobs j on j.id = s.job_id
      where s.status = 'pending'
    ), work_ranges as (${workPresenceSql}), ${summary},
    queue_jobs as (
      select j.*, coalesce(c.first_review, 0)::float8 as first_review,
        coalesce(c.fixed, 0)::float8 as fixed, coalesce(c.open, 0)::float8 as open,
        history.submission_count::int, history.sent_at,
        (j.is_qc and coalesce(c.first_review + c.fixed, 0) > 0) as needs_qc,
        (j.is_annotator and coalesce(c.open, 0) > 0) as needs_fix
      from scoped_jobs j left join work_counts c on c.job_id = j.id
      join lateral (select count(*) submission_count, min(created_at) sent_at
        from submissions s where s.job_id = j.id) history on history.submission_count > 0
    )`;
}

export function queueModeCondition(mode: WorkQueueQuery["mode"]) {
  return mode === "sent"
    ? sql`is_annotator`
    : mode === "qc"
      ? sql`needs_qc`
      : mode === "fix"
        ? sql`needs_fix`
        : sql`(needs_qc or needs_fix)`;
}

export function queueTargetSql(mode: WorkQueueQuery["mode"]) {
  return sql`select json_build_object('trackId', w.track_id, 'frame', w.frame,
      'submissionId', r.submission_id, 'afterTrackId', (${workPredecessorSql})) as target
    from work_targets w join work_ranges r on r.job_id = w.job_id and r.track_id = w.track_id
      and w.frame between r.frame_start and r.frame_end
    where w.job_id = q.id and ${mode === "sent" ? sql`false` : mode === "qc" ? sql`q.is_qc and w.mode = 'qc'` : mode === "fix" ? sql`q.is_annotator and w.mode = 'fix'` : sql`((q.is_qc and w.mode = 'qc') or (q.is_annotator and w.mode = 'fix'))`}
    order by w.frame, w.track_id, r.created_at desc, r.submission_id desc limit 1`;
}
