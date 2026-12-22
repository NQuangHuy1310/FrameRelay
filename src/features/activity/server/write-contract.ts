import "server-only";
import type { DatabaseTransaction } from "@/shared/server/db/types";
import { readJobAccess } from "@/features/jobs/server/access";
import { publishJobChange } from "@/features/jobs/server/change-contract";
import { activityInputSchema } from "../schemas";
import { activityEntries } from "./schema";

export async function recordActivity(tx: DatabaseTransaction, input: unknown) {
  const values = activityInputSchema.parse(input);
  await readJobAccess(tx, values.actorId, values.jobId);
  const [entry] = await tx.insert(activityEntries).values(values).returning();
  // A batch send records its own activity and notifies everyone on the Job.
  await publishJobChange(
    tx,
    values.jobId,
    values.action === "track.completed" ? "annotator" : "all",
  );
  return entry;
}
