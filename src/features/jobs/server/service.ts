import "server-only";
import { z } from "zod";
import { requireSession } from "@/features/auth/server/session";
import { reserveAssignments } from "@/features/groups/server/assignment-contract";
import { getDatabase } from "@/shared/server/db";
import { createJobSchema } from "../schemas";
import { jobs } from "./schema";

export async function createJob(
  headers: Headers,
  inputGroup: unknown,
  input: unknown,
) {
  const { user } = await requireSession(headers);
  const groupId = z.uuid().parse(inputGroup);
  const { annotatorId, qcId, ...values } = createJobSchema.parse(input);
  return getDatabase().transaction(async (tx) => {
    const assignment = await reserveAssignments(
      tx,
      groupId,
      user.id,
      annotatorId,
      qcId,
    );
    const [job] = await tx
      .insert(jobs)
      .values({ ...values, groupId, ...assignment })
      .returning();
    return job;
  });
}
