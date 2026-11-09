import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { authUser } from "@/features/auth/identity-schema";
import { jobReference, trackReference } from "@/features/jobs/scope-schema";

export const submissionStatus = pgEnum("submission_status", [
  "pending",
  "changes_requested",
  "accepted",
]);
export const submissions = pgTable(
  "submissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    groupId: uuid("group_id").notNull(),
    jobId: uuid("job_id").notNull(),
    annotatorId: text("annotator_id")
      .notNull()
      .references(() => authUser.id),
    qcId: text("qc_id")
      .notNull()
      .references(() => authUser.id),
    idempotencyKey: uuid("idempotency_key").notNull(),
    requestHash: text("request_hash").notNull(),
    status: submissionStatus("status").default("pending").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    unique("submissions_job_id_unique").on(table.jobId, table.id),
    unique("submissions_idempotency_unique").on(
      table.jobId,
      table.annotatorId,
      table.idempotencyKey,
    ),
    foreignKey({
      columns: [table.groupId, table.jobId],
      foreignColumns: [jobReference.groupId, jobReference.id],
      name: "submissions_job_scope_fk",
    }),
    index("submissions_qc_inbox_idx").on(
      table.qcId,
      table.status,
      table.createdAt,
      table.id,
    ),
    index("submissions_annotator_sent_idx").on(
      table.annotatorId,
      table.createdAt,
      table.id,
    ),
  ],
);
export const submissionRanges = pgTable(
  "submission_ranges",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    jobId: uuid("job_id").notNull(),
    submissionId: uuid("submission_id").notNull(),
    trackId: uuid("track_id").notNull(),
    frameStart: integer("frame_start").notNull(),
    frameEnd: integer("frame_end").notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.jobId, table.submissionId],
      foreignColumns: [submissions.jobId, submissions.id],
      name: "submission_ranges_submission_fk",
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.jobId, table.trackId],
      foreignColumns: [trackReference.jobId, trackReference.id],
      name: "submission_ranges_track_fk",
    }),
    check(
      "submission_ranges_bounds",
      sql`${table.frameStart} >= 0 AND ${table.frameEnd} >= ${table.frameStart}`,
    ),
    unique("submission_ranges_start_unique").on(
      table.submissionId,
      table.trackId,
      table.frameStart,
    ),
    index("submission_ranges_overlap_idx").on(
      table.jobId,
      table.trackId,
      table.frameStart,
      table.frameEnd,
    ),
  ],
);
