import "server-only";
import { and, eq, exists, or } from "drizzle-orm";
import {
  requireGroupAccess,
  requireOwner,
  lockGroup,
  readMembership,
} from "@/features/groups/server/access";
import { getDatabase } from "@/shared/server/db";
import { createTaskSchema } from "../task-schemas";
import { jobs, tasks } from "./schema";

export async function createTask(
  headers: Headers,
  inputGroup: unknown,
  input: unknown,
) {
  const access = await requireGroupAccess(headers, inputGroup);
  const values = createTaskSchema.parse(input);
  return getDatabase().transaction(async (tx) => {
    await lockGroup(tx, access.groupId);
    requireOwner(await readMembership(tx, access.groupId, access.userId));
    const [task] = await tx
      .insert(tasks)
      .values({ ...values, groupId: access.groupId })
      .returning({ id: tasks.id, name: tasks.name });
    return task;
  });
}

export async function listTasks(headers: Headers, inputGroup: unknown) {
  const access = await requireGroupAccess(headers, inputGroup);
  const db = getDatabase();
  if (!access.isOwner && !access.annotator && !access.qc) return [];
  return db
    .select({ id: tasks.id, name: tasks.name })
    .from(tasks)
    .where(
      and(
        eq(tasks.groupId, access.groupId),
        access.isOwner
          ? undefined
          : exists(
              db
                .select({ id: jobs.id })
                .from(jobs)
                .where(
                  and(
                    eq(jobs.taskId, tasks.id),
                    eq(jobs.groupId, access.groupId),
                    or(
                      access.annotator
                        ? eq(jobs.annotatorMembershipId, access.id)
                        : undefined,
                      access.qc
                        ? eq(jobs.qcMembershipId, access.id)
                        : undefined,
                    ),
                  ),
                ),
            ),
      ),
    )
    .orderBy(tasks.createdAt, tasks.id);
}
