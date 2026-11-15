import "server-only";
import { sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import { requireSession } from "@/features/auth/server/session";
import { getDatabase } from "@/shared/server/db";
import { RequestError } from "@/shared/server/errors";
import {
  workQueuePageSchema,
  workQueueQuerySchema,
} from "../work-queue-schemas";
import {
  queueCtes,
  queueModeCondition,
  queueTargetSql,
} from "./work-queue-sql";

const cursorSchema = z.object({ at: z.iso.datetime(), id: z.uuid() }).strict();
function readCursor(value?: string) {
  if (!value) return null;
  try {
    return cursorSchema.parse(
      JSON.parse(Buffer.from(value, "base64url").toString()),
    );
  } catch {
    throw new RequestError(400, "Cursor công việc không hợp lệ.");
  }
}

// App composition supplies the QC-owned SQL contract; no feature dependency cycle.
export async function listWorkQueue(
  headers: Headers,
  input: unknown,
  summary: SQL,
) {
  const { user } = await requireSession(headers);
  const query = workQueueQuerySchema.parse(input);
  const cursor = readCursor(query.after);
  const ctes = queueCtes(user.id, query, summary);
  return getDatabase().transaction(
    async (tx) => {
      const totals = await tx.execute(sql`${ctes} select
      count(*) filter(where needs_qc or needs_fix)::int as action,
      count(*) filter(where needs_qc)::int as qc,
      count(*) filter(where needs_fix)::int as fix,
      count(*) filter(where is_annotator)::int as sent from queue_jobs`);
      const rows = await tx.execute(sql`${ctes} select q.*,
      to_char(q.sent_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') as sent_time,
      destination.target from queue_jobs q
      left join lateral (${queueTargetSql(query.mode)}) destination on true
      where ${queueModeCondition(query.mode)}
        ${cursor ? sql`and (q.sent_at, q.id) > (${cursor.at}::timestamptz, ${cursor.id}::uuid)` : sql``}
      order by q.sent_at, q.id limit ${query.limit + 1}`);
      const page = rows.rows.slice(0, query.limit);
      const last = page.at(-1);
      return workQueuePageSchema.parse({
        totals: totals.rows[0],
        next:
          rows.rows.length > query.limit && last
            ? Buffer.from(
                JSON.stringify({ at: last.sent_time, id: last.id }),
              ).toString("base64url")
            : null,
        items: page.map(serializeWorkJob),
      });
    },
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );
}

function serializeWorkJob(r: Record<string, unknown>) {
  return {
    id: r.id,
    groupId: r.group_id,
    taskId: r.task_id,
    name: r.name,
    groupName: r.group_name,
    taskName: r.task_name,
    annotatorName: r.annotator_name,
    qcName: r.qc_name,
    isQc: r.is_qc,
    isAnnotator: r.is_annotator,
    firstReview: r.first_review,
    fixed: r.fixed,
    open: r.open,
    submissionCount: r.submission_count,
    sentAt: r.sent_time,
    target: r.target,
  };
}
