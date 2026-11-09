import {
  boolean,
  index,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { authUser } from "@/features/auth/identity-schema";

export const groups = pgTable(
  "groups",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    ownerId: text("owner_id")
      .notNull()
      .references(() => authUser.id),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("groups_owner_idx").on(table.ownerId)],
);

export const memberships = pgTable(
  "group_memberships",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    groupId: uuid("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => authUser.id),
    annotator: boolean("annotator").default(false).notNull(),
    qc: boolean("qc").default(false).notNull(),
    hasAssignments: boolean("has_assignments").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    unique("memberships_group_user_unique").on(table.groupId, table.userId),
    unique("memberships_group_id_unique").on(table.groupId, table.id),
    index("memberships_user_idx").on(table.userId),
  ],
);

export const groupErrorCodes = pgTable(
  "group_error_codes",
  {
    groupId: uuid("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    label: text("label").notNull(),
  },
  (table) => [primaryKey({ columns: [table.groupId, table.code] })],
);
