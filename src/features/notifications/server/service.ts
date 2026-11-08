import "server-only";
import { and, desc, eq, lt, sql } from "drizzle-orm";
import { z } from "zod";
import { requireSession } from "@/features/auth/server/session";
import { currentMembershipCondition } from "@/features/groups/server/access";
import { getDatabase } from "@/shared/server/db";
import { RequestError } from "@/shared/server/errors";
import { notificationPageQuerySchema, notificationPageSchema, notificationSchema } from "../schemas";
import { notifications } from "./schema";

export function serializeNotification(row: typeof notifications.$inferSelect) {
  return notificationSchema.parse({ ...row, createdAt: row.createdAt.toISOString(), readAt: row.readAt?.toISOString() ?? null });
}

export async function listNotifications(headers: Headers, input: unknown) {
  const { user } = await requireSession(headers);
  const query = notificationPageQuerySchema.parse(input);
  const rows = await getDatabase().select().from(notifications).where(and(
    eq(notifications.recipientId, user.id), currentMembershipCondition(user.id, notifications.groupId),
    query.before ? lt(notifications.cursor, query.before) : undefined,
  )).orderBy(desc(notifications.cursor)).limit(query.limit + 1);
  const page = rows.slice(0, query.limit);
  return notificationPageSchema.parse({ items: page.map(serializeNotification), next: rows.length > query.limit ? page.at(-1)!.cursor : null });
}

export async function markNotificationRead(headers: Headers, input: unknown) {
  const { user } = await requireSession(headers);
  const id = z.uuid().parse(input);
  const [row] = await getDatabase().update(notifications).set({ readAt: sql`coalesce(${notifications.readAt}, now())` }).where(and(
    eq(notifications.id, id), eq(notifications.recipientId, user.id), currentMembershipCondition(user.id, notifications.groupId),
  )).returning();
  if (!row) throw new RequestError(404, "Không tìm thấy thông báo.");
  return serializeNotification(row);
}
