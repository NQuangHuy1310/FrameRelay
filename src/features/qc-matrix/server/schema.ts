import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { errorCodeReference } from "@/features/groups/error-catalog-schema";
import { jobReference, trackReference } from "@/features/jobs/scope-schema";
import { submissionReference } from "@/features/submissions/scope-schema";

export const qcCells = pgTable(
  "qc_cells",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    groupId: uuid("group_id").notNull(),
    jobId: uuid("job_id").notNull(),
    submissionId: uuid("submission_id").notNull(),
    trackId: uuid("track_id").notNull(),
    frame: integer("frame").notNull(),
    review: text("review", { enum: ["pending", "reviewed"] })
      .default("reviewed")
      .notNull(),
    resolution: text("resolution", {
      enum: ["none", "open", "fixed", "verified"],
    })
      .default("none")
      .notNull(),
    revision: integer("revision").default(1).notNull(),
  },
  (table) => [
    unique("qc_cells_region_unique").on(
      table.submissionId,
      table.trackId,
      table.frame,
    ),
    unique("qc_cells_group_id_unique").on(table.groupId, table.id),
    check("qc_cells_frame_valid", sql`${table.frame} >= 0`),
    check("qc_cells_revision_valid", sql`${table.revision} > 0`),
    check(
      "qc_cells_review_valid",
      sql`${table.review} in ('pending', 'reviewed')`,
    ),
    check(
      "qc_cells_resolution_valid",
      sql`${table.resolution} in ('none', 'open', 'fixed', 'verified')`,
    ),
    foreignKey({
      columns: [table.groupId, table.jobId],
      foreignColumns: [jobReference.groupId, jobReference.id],
      name: "qc_cells_job_fk",
    }),
    foreignKey({
      columns: [table.jobId, table.submissionId],
      foreignColumns: [submissionReference.jobId, submissionReference.id],
      name: "qc_cells_submission_fk",
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.jobId, table.trackId],
      foreignColumns: [trackReference.jobId, trackReference.id],
      name: "qc_cells_track_fk",
    }),
    index("qc_cells_group_job_idx").on(table.groupId, table.jobId),
    index("qc_cells_job_submission_idx").on(table.jobId, table.submissionId),
    index("qc_cells_job_track_idx").on(table.jobId, table.trackId),
  ],
);

export const qcCellErrors = pgTable(
  "qc_cell_errors",
  {
    cellId: uuid("cell_id").notNull(),
    groupId: uuid("group_id").notNull(),
    code: text("code").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.cellId, table.code] }),
    foreignKey({
      columns: [table.groupId, table.cellId],
      foreignColumns: [qcCells.groupId, qcCells.id],
      name: "qc_cell_errors_cell_fk",
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.groupId, table.code],
      foreignColumns: [errorCodeReference.groupId, errorCodeReference.code],
      name: "qc_cell_errors_catalog_fk",
    }),
    index("qc_cell_errors_group_cell_idx").on(table.groupId, table.cellId),
    index("qc_cell_errors_catalog_idx").on(table.groupId, table.code),
  ],
);
