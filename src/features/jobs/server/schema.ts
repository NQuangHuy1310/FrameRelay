import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { groups, memberships } from "@/features/groups/assignment-schema";

export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    groupId: uuid("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    unique("tasks_group_id_unique").on(table.groupId, table.id),
    index("tasks_group_created_idx").on(
      table.groupId,
      table.createdAt,
      table.id,
    ),
  ],
);

export const jobs = pgTable(
  "jobs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    groupId: uuid("group_id")
      .notNull()
      .references(() => groups.id),
    taskId: uuid("task_id").notNull(),
    name: text("name").notNull(),
    frameStart: integer("frame_start").notNull().default(0),
    frameEnd: integer("frame_end").notNull(),
    objectCount: integer("object_count"),
    qcBatchSize: integer("qc_batch_size").default(1).notNull(),
    workflowRevision: integer("workflow_revision").default(1).notNull(),
    annotatorMembershipId: uuid("annotator_membership_id").notNull(),
    qcMembershipId: uuid("qc_membership_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.groupId, table.taskId],
      foreignColumns: [tasks.groupId, tasks.id],
      name: "jobs_task_group_fk",
    }),
    index("jobs_task_idx").on(table.taskId),
    unique("jobs_group_id_unique").on(table.groupId, table.id),
    check(
      "jobs_frame_bounds",
      sql`${table.frameStart} >= 0 AND ${table.frameEnd} >= ${table.frameStart}`,
    ),
    check(
      "jobs_distinct_pair",
      sql`${table.annotatorMembershipId} <> ${table.qcMembershipId}`,
    ),
    check("jobs_batch_size_valid", sql`${table.qcBatchSize} between 1 and 50`),
    check("jobs_workflow_revision_valid", sql`${table.workflowRevision} > 0`),
    check("jobs_object_count_positive", sql`${table.objectCount} > 0`),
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
    annotationState: text("annotation_state", {
      enum: ["draft", "done", "submitted"],
    })
      .default("draft")
      .notNull(),
    readyRanges: jsonb("ready_ranges")
      .$type<{ start: number; end: number }[]>()
      .default([])
      .notNull(),
    sentRanges: jsonb("sent_ranges")
      .$type<{ start: number; end: number }[]>()
      .default([])
      .notNull(),
    revision: integer("revision").default(1).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    check(
      "tracks_annotation_state_valid",
      sql`${table.annotationState} in ('draft', 'done', 'submitted')`,
    ),
    check("tracks_revision_valid", sql`${table.revision} > 0`),
    index("tracks_job_state_idx").on(
      table.jobId,
      table.annotationState,
      table.id,
    ),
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

export const trackNotes = pgTable(
  "job_track_notes",
  {
    trackId: uuid("track_id")
      .notNull()
      .references(() => tracks.id, { onDelete: "cascade" }),
    role: text("role", { enum: ["annotator", "qc"] }).notNull(),
    content: text("content").notNull(),
    revision: integer("revision").notNull().default(1),
  },
  (table) => [
    primaryKey({ columns: [table.trackId, table.role] }),
    check("track_notes_role_valid", sql`${table.role} in ('annotator', 'qc')`),
    check(
      "track_notes_length_valid",
      sql`char_length(${table.content}) <= 1000`,
    ),
    check("track_notes_revision_valid", sql`${table.revision} > 0`),
  ],
);
