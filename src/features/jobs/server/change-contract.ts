import "server-only";
import { and, eq, or, sql } from "drizzle-orm";
import { z } from "zod";
import { groups, memberships } from "@/features/groups/assignment-schema";
import { getDatabase } from "@/shared/server/db";
import type { DatabaseTransaction } from "@/shared/server/db/types";
import { jobs } from "./schema";

export const JOB_CHANGE_CHANNEL = "framerelay_job_changes";

const jobChangeSchema = z.object({
  jobId: z.uuid(),
  audience: z.enum(["annotator", "all"]),
});
export type JobChange = z.infer<typeof jobChangeSchema>;
export type JobChangeAudience = JobChange["audience"];

export async function publishJobChange(
  tx: DatabaseTransaction,
  jobId: string,
  audience: JobChangeAudience = "all",
) {
  await tx.execute(
    sql`select pg_notify(${JOB_CHANGE_CHANNEL}, ${`${audience}:${jobId}`})`,
  );
}

export function parseJobChange(payload = ""): JobChange | null {
  const [audience, jobId] = payload.split(":");
  return jobChangeSchema.safeParse({ audience, jobId }).data ?? null;
}

// Unsent annotation progress only concerns the assigned Annotator's own tabs.
export async function readJobChangeRecipients({ jobId, audience }: JobChange) {
  const rows = await getDatabase()
    .select({ userId: memberships.userId })
    .from(jobs)
    .innerJoin(groups, eq(jobs.groupId, groups.id))
    .innerJoin(memberships, eq(memberships.groupId, jobs.groupId))
    .where(
      and(
        eq(jobs.id, jobId),
        or(
          audience === "all"
            ? eq(memberships.userId, groups.ownerId)
            : undefined,
          and(
            eq(memberships.id, jobs.annotatorMembershipId),
            eq(memberships.annotator, true),
          ),
          audience === "all"
            ? and(
                eq(memberships.id, jobs.qcMembershipId),
                eq(memberships.qc, true),
              )
            : undefined,
        ),
      ),
    );
  return new Set(rows.map(({ userId }) => userId));
}
