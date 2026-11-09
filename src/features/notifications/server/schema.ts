import {
  bigint,
  foreignKey,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { authUser } from "@/features/auth/identity-schema";
import { jobReference } from "@/features/jobs/scope-schema";
import type { NotificationKind, NotificationPayload } from "../schemas";

export const notificationStreams = pgTable("notification_streams", {
  recipientId: text("recipient_id")
    .primaryKey()
    .references(() => authUser.id, { onDelete: "cascade" }),
  cursor: bigint("cursor", { mode: "number" }).notNull().default(0),
});

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    recipientId: text("recipient_id")
      .notNull()
      .references(() => authUser.id, { onDelete: "cascade" }),
    groupId: uuid("group_id").notNull(),
    jobId: uuid("job_id").notNull(),
    cursor: bigint("cursor", { mode: "number" }).notNull(),
    kind: text("kind").$type<NotificationKind>().notNull(),
    payload: jsonb("payload").$type<NotificationPayload>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    readAt: timestamp("read_at", { withTimezone: true }),
  },
  (table) => [
    unique("notifications_recipient_cursor_unique").on(
      table.recipientId,
      table.cursor,
    ),
    foreignKey({
      columns: [table.groupId, table.jobId],
      foreignColumns: [jobReference.groupId, jobReference.id],
      name: "notifications_job_scope_fk",
    }),
    index("notifications_unread_idx").on(table.recipientId, table.readAt),
  ],
);
