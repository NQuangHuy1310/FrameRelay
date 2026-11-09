import "server-only";
import { eq, sql } from "drizzle-orm";
import type { DatabaseTransaction } from "@/shared/server/db/types";
import { readMembership } from "@/features/groups/server/access";
import { notificationInputSchema } from "../schemas";
import { notifications, notificationStreams } from "./schema";

export const NOTIFICATION_CHANNEL = "framerelay_notifications";

// The business service determines the recipient and supplies its existing transaction.
export async function recordNotification(
  tx: DatabaseTransaction,
  input: unknown,
) {
  const values = notificationInputSchema.parse(input);
  await readMembership(tx, values.groupId, values.recipientId);
  await tx
    .insert(notificationStreams)
    .values({ recipientId: values.recipientId })
    .onConflictDoNothing();
  const [stream] = await tx
    .update(notificationStreams)
    .set({ cursor: sql`${notificationStreams.cursor} + 1` })
    .where(eq(notificationStreams.recipientId, values.recipientId))
    .returning();
  if (!Number.isSafeInteger(stream.cursor))
    throw new Error("Notification cursor exhausted");
  const [notification] = await tx
    .insert(notifications)
    .values({ ...values, cursor: stream.cursor })
    .returning();
  await tx.execute(
    sql`select pg_notify(${NOTIFICATION_CHANNEL}, ${notification.id})`,
  );
  return notification;
}
