import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";
import { requireSession } from "@/features/auth/server/session";
import { authUser } from "@/features/auth/identity-schema";
import { readJobAccess } from "@/features/jobs/server/access";
import { getDatabase } from "@/shared/server/db";
import { RequestError } from "@/shared/server/errors";
import { z } from "zod";
import { activityPageQuerySchema, activityPageSchema } from "../schemas";
import { activityEntries as entries } from "./schema";

export async function listJobActivity(
  headers: Headers,
  inputJob: unknown,
  input: unknown,
) {
  const { user } = await requireSession(headers);
  const jobId = z.uuid().parse(inputJob);
  const query = activityPageQuerySchema.parse(input);
  return getDatabase().transaction(
    async (tx) => {
      await readJobAccess(tx, user.id, jobId);
      if (query.after) {
        const [cursor] = await tx
          .select({ id: entries.id })
          .from(entries)
          .where(and(eq(entries.jobId, jobId), eq(entries.id, query.after)));
        if (!cursor)
          throw new RequestError(400, "Cursor lịch sử không hợp lệ.");
      }
      const rows = await tx
        .select({
          id: entries.id,
          groupId: entries.groupId,
          jobId: entries.jobId,
          actorId: entries.actorId,
          actorName: authUser.name,
          subjectId: entries.subjectId,
          action: entries.action,
          before: entries.before,
          after: entries.after,
          createdAt: entries.createdAt,
        })
        .from(entries)
        .innerJoin(authUser, eq(authUser.id, entries.actorId))
        .where(
          and(
            eq(entries.jobId, jobId),
            query.after
              ? sql`(${entries.createdAt}, ${entries.id}) < (select created_at, id from activity_entries where id = ${query.after} and job_id = ${jobId})`
              : undefined,
          ),
        )
        .orderBy(desc(entries.createdAt), desc(entries.id))
        .limit(query.limit + 1);
      const page = rows.slice(0, query.limit);
      return activityPageSchema.parse({
        items: page.map((row) => ({
          ...row,
          createdAt: row.createdAt.toISOString(),
        })),
        next: rows.length > query.limit ? page.at(-1)!.id : null,
      });
    },
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );
}
