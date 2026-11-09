import "server-only";
import { and, desc, eq, sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import { requireSession } from "@/features/auth/server/session";
import { currentMembershipCondition } from "@/features/groups/server/access";
import {
  getJobAccess,
  jobAssignmentCondition,
} from "@/features/jobs/server/access";
import { jobReference, trackReference } from "@/features/jobs/scope-schema";
import { getDatabase } from "@/shared/server/db";
import { RequestError } from "@/shared/server/errors";
import {
  inboxQuerySchema,
  submissionPageQuerySchema,
  submissionPageSchema,
  submissionDetailSchema,
} from "../schemas";
import { getSubmissionAccess } from "./access";
import { submissions, submissionRanges } from "./schema";

const selection = {
  id: submissions.id,
  groupId: submissions.groupId,
  jobId: submissions.jobId,
  jobName: jobReference.name,
  annotatorId: submissions.annotatorId,
  qcId: submissions.qcId,
  status: submissions.status,
  createdAt: submissions.createdAt,
};

async function readPage(
  condition: SQL | undefined,
  query: z.infer<typeof submissionPageQuerySchema>,
) {
  if (!condition) throw new Error("Submission scope is required");
  if (query.after) {
    const [cursor] = await getDatabase()
      .select({ id: submissions.id })
      .from(submissions)
      .where(and(condition, eq(submissions.id, query.after)));
    if (!cursor) throw new RequestError(400, "Cursor lượt gửi không hợp lệ.");
  }
  const rows = await getDatabase()
    .select(selection)
    .from(submissions)
    .innerJoin(jobReference, eq(jobReference.id, submissions.jobId))
    .where(
      and(
        condition,
        query.status ? eq(submissions.status, query.status) : undefined,
        query.after
          ? sql`(${submissions.createdAt}, ${submissions.id}) < (select created_at, id from submissions where id = ${query.after})`
          : undefined,
      ),
    )
    .orderBy(desc(submissions.createdAt), desc(submissions.id))
    .limit(query.limit + 1);
  const page = rows.slice(0, query.limit);
  return submissionPageSchema.parse({
    items: page.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
    })),
    next: rows.length > query.limit ? page.at(-1)!.id : null,
  });
}

export async function listInbox(headers: Headers, input: unknown) {
  const { user } = await requireSession(headers);
  const query = inboxQuerySchema.parse(input);
  return readPage(
    and(
      eq(
        query.mode === "inbox" ? submissions.qcId : submissions.annotatorId,
        user.id,
      ),
      jobAssignmentCondition(
        user.id,
        submissions.jobId,
        query.mode === "inbox" ? "qc" : "annotator",
      ),
    ),
    query,
  );
}

export async function listJobSubmissions(
  headers: Headers,
  jobId: unknown,
  input: unknown,
) {
  const access = await getJobAccess(headers, jobId);
  return readPage(
    and(
      eq(submissions.jobId, access.job.id),
      currentMembershipCondition(access.userId, submissions.groupId),
    ),
    submissionPageQuerySchema.parse(input),
  );
}

export async function getSubmission(headers: Headers, input: unknown) {
  const access = await getSubmissionAccess(headers, input);
  const rows = await getDatabase()
    .select({
      trackId: submissionRanges.trackId,
      trackLabel: trackReference.trackKey,
      start: submissionRanges.frameStart,
      end: submissionRanges.frameEnd,
    })
    .from(submissionRanges)
    .innerJoin(trackReference, eq(trackReference.id, submissionRanges.trackId))
    .where(eq(submissionRanges.submissionId, access.submission.id))
    .orderBy(submissionRanges.trackId, submissionRanges.frameStart);
  const items = new Map<
    string,
    z.infer<typeof submissionDetailSchema>["items"][number]
  >();
  for (const row of rows) {
    const item = items.get(row.trackId) ?? {
      trackId: row.trackId,
      trackLabel: row.trackLabel,
      ranges: [],
    };
    item.ranges.push({ start: row.start, end: row.end });
    items.set(row.trackId, item);
  }
  return submissionDetailSchema.parse({
    submission: {
      ...access.submission,
      jobName: access.job.name,
      createdAt: access.submission.createdAt.toISOString(),
    },
    items: [...items.values()],
    isOwner: access.isOwner,
    isAnnotator: access.isAnnotator,
    isQc: access.isQc,
  });
}
