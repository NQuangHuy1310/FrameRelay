import "server-only";
import { and, count, desc, eq, isNull, lt, or, sql } from "drizzle-orm";
import { z } from "zod";
import { requireSession } from "@/features/auth/server/session";
import { jobAssignmentCondition } from "@/features/jobs/server/access";
import { getDatabase } from "@/shared/server/db";
import { RequestError } from "@/shared/server/errors";
import {
  notificationPageQuerySchema,
  notificationRecordPageSchema,
  notificationSchema,
} from "../schemas";
import { notifications } from "./schema";

export function serializeNotification(row: typeof notifications.$inferSelect) {
  return notificationSchema.parse({
    ...row,
    createdAt: row.createdAt.toISOString(),
    readAt: row.readAt?.toISOString() ?? null,
  });
}

export function recipientCondition(userId: string) {
  return and(
    eq(notifications.recipientId, userId),
    or(
      and(
        eq(notifications.kind, "submission.ready"),
        jobAssignmentCondition(userId, notifications.jobId, "qc"),
      ),
      and(
        eq(notifications.kind, "feedback.ready"),
        jobAssignmentCondition(userId, notifications.jobId, "annotator"),
      ),
    ),
  );
}

export async function listNotifications(headers: Headers, input: unknown) {
  const { user } = await requireSession(headers);
  const query = notificationPageQuerySchema.parse(input);
  const db = getDatabase();
  const [rows, [summary]] = await Promise.all([
    db
      .select()
      .from(notifications)
      .where(
        and(
          recipientCondition(user.id),
          query.before ? lt(notifications.cursor, query.before) : undefined,
        ),
      )
      .orderBy(desc(notifications.cursor))
      .limit(query.limit + 1),
    db
      .select({ unreadCount: count() })
      .from(notifications)
      .where(and(recipientCondition(user.id), isNull(notifications.readAt))),
  ]);
  const page = rows.slice(0, query.limit);
  return notificationRecordPageSchema.parse({
    items: page.map(serializeNotification),
    unreadCount: summary.unreadCount,
    next: rows.length > query.limit ? page.at(-1)!.cursor : null,
  });
}

export async function markNotificationRead(headers: Headers, input: unknown) {
  const { user } = await requireSession(headers);
  const id = z.uuid().parse(input);
  const [row] = await getDatabase()
    .update(notifications)
    .set({ readAt: sql`coalesce(${notifications.readAt}, now())` })
    .where(and(eq(notifications.id, id), recipientCondition(user.id)))
    .returning();
  if (!row) throw new RequestError(404, "Không tìm thấy thông báo.");
  return serializeNotification(row);
}

export async function getNotification(headers: Headers, input: unknown) {
  const { user } = await requireSession(headers);
  const id = z.uuid().parse(input);
  const [row] = await getDatabase()
    .select()
    .from(notifications)
    .where(and(eq(notifications.id, id), recipientCondition(user.id)));
  if (!row) throw new RequestError(404, "Không tìm thấy thông báo.");
  return serializeNotification(row);
}
