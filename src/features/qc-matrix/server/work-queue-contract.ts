import "server-only";
import { sql } from "drizzle-orm";
import { qcCells, qcCellErrors } from "./schema";

// Input CTE work_ranges: authorized, writable submitted intervals clipped to presence.
// Output counts and a bounded destination. int8 ranges avoid frame-end overflow.
export const workSummaryCtes = sql`
  work_spans as (
    select job_id, track_id, range_agg(int8range(frame_start::bigint, frame_end::bigint + 1)) spans
    from work_ranges group by job_id, track_id
  ), work_cells as (
    select distinct on (c.job_id, c.track_id, c.frame) c.*,
      exists(select 1 from ${qcCellErrors} e where e.cell_id = c.id) as has_error
    from ${qcCells} c join work_ranges r on r.submission_id = c.submission_id
      and r.track_id = c.track_id and c.frame between r.frame_start and r.frame_end
    order by c.job_id, c.track_id, c.frame, r.created_at desc, r.submission_id desc
  ), work_counts as (
    select p.job_id,
      sum((select coalesce(sum(upper(s) - lower(s)), 0) from unnest(p.spans) s))
        - sum((select count(*) from work_cells c where c.track_id = p.track_id and c.review <> 'pending')) as first_review,
      sum((select count(*) from work_cells c where c.track_id = p.track_id and c.review <> 'pending' and c.resolution = 'fixed' and c.has_error)) as fixed,
      sum((select count(*) from work_cells c where c.track_id = p.track_id and c.resolution = 'open' and c.has_error)) as open
    from work_spans p group by p.job_id
  ), qc_targets as (
    select p.job_id, p.track_id, lower(s)::int as frame, 'qc'::text as mode
    from work_spans p cross join lateral unnest(p.spans - coalesce((
      select range_agg(int8range(c.frame::bigint, c.frame::bigint + 1))
      from work_cells c where c.track_id = p.track_id and c.review <> 'pending'
        and not (c.resolution = 'fixed' and c.has_error)
    ), '{}'::int8multirange)) s
  ), fix_targets as (
    select job_id, track_id, frame, 'fix'::text as mode from work_cells
    where resolution = 'open' and has_error
  ), work_targets as (select * from qc_targets union all select * from fix_targets)`;
