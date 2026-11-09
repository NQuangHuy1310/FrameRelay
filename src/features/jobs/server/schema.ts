import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { groups, memberships } from "@/features/groups/assignment-schema";

export const jobs = pgTable(
  "jobs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    groupId: uuid("group_id")
      .notNull()
      .references(() => groups.id),
    name: text("name").notNull(),
    frameStart: integer("frame_start").notNull().default(0),
    frameEnd: integer("frame_end").notNull(),
    annotatorMembershipId: uuid("annotator_membership_id").notNull(),
    qcMembershipId: uuid("qc_membership_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    unique("jobs_group_id_unique").on(table.groupId, table.id),
    check(
      "jobs_frame_bounds",
      sql`${table.frameStart} >= 0 AND ${table.frameEnd} >= ${table.frameStart}`,
    ),
    check(
      "jobs_distinct_pair",
      sql`${table.annotatorMembershipId} <> ${table.qcMembershipId}`,
    ),
    foreignKey({
      columns: [table.groupId, table.annotatorMembershipId],
      foreignColumns: [memberships.groupId, memberships.id],
      name: "jobs_annotator_membership_fk",
    }),
    foreignKey({
      columns: [table.groupId, table.qcMembershipId],
      foreignColumns: [memberships.groupId, memberships.id],
      name: "jobs_qc_membership_fk",
    }),
    index("jobs_group_created_idx").on(
      table.groupId,
      table.createdAt,
      table.id,
    ),
    index("jobs_annotator_idx").on(table.annotatorMembershipId),
    index("jobs_qc_idx").on(table.qcMembershipId),
  ],
);

export const tracks = pgTable(
  "job_tracks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    jobId: uuid("job_id")
      .notNull()
      .references(() => jobs.id),
    trackKey: text("track_key").notNull(),
    className: text("class_name").default("").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    unique("tracks_job_key_unique").on(table.jobId, table.trackKey),
    unique("tracks_job_id_unique").on(table.jobId, table.id),
    index("tracks_job_cursor_idx").on(table.jobId, table.id),
  ],
);

export const trackRanges = pgTable(
  "track_ranges",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    trackId: uuid("track_id")
      .notNull()
      .references(() => tracks.id, { onDelete: "cascade" }),
    frameStart: integer("frame_start").notNull(),
    frameEnd: integer("frame_end").notNull(),
  },
  (table) => [
    check(
      "track_ranges_bounds",
      sql`${table.frameStart} >= 0 AND ${table.frameEnd} >= ${table.frameStart}`,
    ),
    unique("track_ranges_start_unique").on(table.trackId, table.frameStart),
  ],
);
