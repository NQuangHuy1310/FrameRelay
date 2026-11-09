import "server-only";
import { and, eq } from "drizzle-orm";
import { RequestError } from "@/shared/server/errors";
import { z } from "zod";
import { requireSession } from "@/features/auth/server/session";
import { reserveAssignments } from "@/features/groups/server/assignment-contract";
import { getDatabase } from "@/shared/server/db";
import { createJobSchema } from "../schemas";
import { jobs, tasks } from "./schema";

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
    const [task] = await tx
      .select({ id: tasks.id })
      .from(tasks)
      .where(and(eq(tasks.id, values.taskId), eq(tasks.groupId, groupId)));
    if (!task) throw new RequestError(404, "Không tìm thấy Task trong nhóm.");
    const [job] = await tx
      .insert(jobs)
      .values({ ...values, groupId, ...assignment })
      .returning();
    return job;
  });
}
