import "server-only";
import type { DatabaseTransaction } from "@/shared/server/db/types";
import { readJobAccess } from "@/features/jobs/server/access";
import { activityInputSchema } from "../schemas";
import { activityEntries } from "./schema";

export async function recordActivity(tx: DatabaseTransaction, input: unknown) {
  const values = activityInputSchema.parse(input);
  await readJobAccess(tx, values.actorId, values.jobId);
  const [entry] = await tx.insert(activityEntries).values(values).returning();
  return entry;
}
