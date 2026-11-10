import "server-only";
import { and, eq, inArray, or } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { z } from "zod";
import { requireSession } from "@/features/auth/server/session";
import { authUser } from "@/features/auth/identity-schema";
import { groups } from "@/features/groups/assignment-schema";
import { jobAssignmentCondition } from "@/features/jobs/server/access";
import { jobReference, taskReference } from "@/features/jobs/scope-schema";
import { getDatabase } from "@/shared/server/db";
import { submissions } from "./schema";

const annotator = alias(authUser, "notification_annotator");
const qc = alias(authUser, "notification_qc");

export async function readNotificationContexts(
  headers: Headers,
  input: unknown,
) {
  const { user } = await requireSession(headers);
  const ids = z.array(z.uuid()).max(50).parse(input);
  if (!ids.length) return new Map<string, never>();
  const rows = await getDatabase()
    .select({
      submissionId: submissions.id,
      jobId: submissions.jobId,
      groupId: submissions.groupId,
      jobName: jobReference.name,
      taskName: taskReference.name,
      groupName: groups.name,
      annotatorName: annotator.name,
      qcName: qc.name,
      status: submissions.status,
    })
    .from(submissions)
    .innerJoin(jobReference, eq(jobReference.id, submissions.jobId))
    .innerJoin(taskReference, eq(taskReference.id, jobReference.taskId))
    .innerJoin(groups, eq(groups.id, submissions.groupId))
    .innerJoin(annotator, eq(annotator.id, submissions.annotatorId))
    .innerJoin(qc, eq(qc.id, submissions.qcId))
    .where(
      and(
        inArray(submissions.id, ids),
        or(
          and(
            eq(submissions.qcId, user.id),
            jobAssignmentCondition(user.id, submissions.jobId, "qc"),
          ),
          and(
            eq(submissions.annotatorId, user.id),
            jobAssignmentCondition(user.id, submissions.jobId, "annotator"),
          ),
        ),
      ),
    );
  return new Map(rows.map((row) => [row.submissionId, row]));
}
