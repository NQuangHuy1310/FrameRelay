import "server-only";
import { and, asc, eq, gt, lte } from "drizzle-orm";
import { requireSession } from "@/features/auth/server/session";
import { getDatabase } from "@/shared/server/db";
import { RequestError } from "@/shared/server/errors";
import {
  notificationReplayQuerySchema,
  notificationReplaySchema,
} from "../schemas";
import { notifications, notificationStreams } from "./schema";
import { recipientCondition, serializeNotification } from "./service";

export async function readNotificationsAfter(headers: Headers, input: unknown) {
  const { user } = await requireSession(headers);
  const query = notificationReplayQuerySchema.parse(input);
  const [stream] = await getDatabase()
    .select()
    .from(notificationStreams)
    .where(eq(notificationStreams.recipientId, user.id));
  const highWatermark = stream?.cursor ?? 0;
  if (query.after > highWatermark)
    throw new RequestError(
      409,
      "Cursor thông báo vượt dữ liệu hiện có; cần tải lại từ đầu.",
    );
  const rows = await getDatabase()
    .select()
    .from(notifications)
    .where(
      and(
        recipientCondition(user.id),
        gt(notifications.cursor, query.after),
        lte(notifications.cursor, highWatermark),
      ),
    )
    .orderBy(asc(notifications.cursor))
    .limit(query.limit + 1);
  const page = rows.slice(0, query.limit).map(serializeNotification);
  const hasMore = rows.length > query.limit;
  return notificationReplaySchema.parse({
    events: page.map((row) => ({
      version: row.payload.version,
      createdAt: row.createdAt,
      id: row.id,
      cursor: row.cursor,
      kind: row.kind,
      groupId: row.groupId,
      jobId: row.jobId,
      submissionId: row.payload.submissionId,
    })),
    cursor: hasMore ? page.at(-1)!.cursor : highWatermark,
    hasMore,
  });
}

export async function readNotificationWatermark(headers: Headers) {
  const { user } = await requireSession(headers);
  const [stream] = await getDatabase()
    .select()
    .from(notificationStreams)
    .where(eq(notificationStreams.recipientId, user.id));
  return stream?.cursor ?? 0;
}
