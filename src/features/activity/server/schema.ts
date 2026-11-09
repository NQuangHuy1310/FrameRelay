import {
  foreignKey,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { authUser } from "@/features/auth/identity-schema";
import { jobReference } from "@/features/jobs/scope-schema";
import type { ActivityInput } from "../schemas";

export const activityEntries = pgTable(
  "activity_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    groupId: uuid("group_id").notNull(),
    jobId: uuid("job_id").notNull(),
    actorId: text("actor_id")
      .notNull()
      .references(() => authUser.id),
    subjectId: uuid("subject_id").notNull(),
    action: text("action").$type<ActivityInput["action"]>().notNull(),
    before: jsonb("before").$type<ActivityInput["before"]>(),
    after: jsonb("after").$type<ActivityInput["after"]>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.groupId, table.jobId],
      foreignColumns: [jobReference.groupId, jobReference.id],
      name: "activity_job_scope_fk",
    }),
    index("activity_job_created_idx").on(
      table.jobId,
      table.createdAt,
      table.id,
    ),
  ],
);
