import "server-only";
import { sql } from "drizzle-orm";
import { overviewJobCondition } from "@/features/jobs/server/overview-contract";
import { getDatabase } from "@/shared/server/db";
import { submissions } from "./schema";

// Counts submission statuses, independently of individual QC cell states.
export async function readOverviewSubmissions(userId: string) {
  return getDatabase()
    .select({
      groupId: submissions.groupId,
      pending: sql<number>`count(*) filter (where ${submissions.status} = 'pending')::int`,
      feedback: sql<number>`count(*) filter (where ${submissions.status} = 'changes_requested')::int`,
      reviewed: sql<number>`count(*) filter (where ${submissions.status} = 'accepted')::int`,
    })
    .from(submissions)
    .where(overviewJobCondition(userId, submissions.jobId))
    .groupBy(submissions.groupId);
}
