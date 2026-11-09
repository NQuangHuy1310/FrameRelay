ALTER TABLE "jobs" ADD COLUMN "qc_batch_size" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "jobs" ADD COLUMN "workflow_revision" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "job_tracks" ADD COLUMN "annotation_state" text DEFAULT 'draft' NOT NULL;--> statement-breakpoint
ALTER TABLE "job_tracks" ADD COLUMN "revision" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
CREATE INDEX "tracks_job_state_idx" ON "job_tracks" USING btree ("job_id","annotation_state","id");--> statement-breakpoint
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_batch_size_valid" CHECK ("jobs"."qc_batch_size" between 1 and 50);--> statement-breakpoint
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_workflow_revision_valid" CHECK ("jobs"."workflow_revision" > 0);--> statement-breakpoint
ALTER TABLE "job_tracks" ADD CONSTRAINT "tracks_annotation_state_valid" CHECK ("job_tracks"."annotation_state" in ('draft', 'done', 'submitted'));--> statement-breakpoint
ALTER TABLE "job_tracks" ADD CONSTRAINT "tracks_revision_valid" CHECK ("job_tracks"."revision" > 0);
--> statement-breakpoint
INSERT INTO "group_error_codes" ("group_id", "code", "label")
SELECT "id", 'O', 'Chồng lấn (mã của tool, giữ nguyên)' FROM "groups"
ON CONFLICT ("group_id", "code") DO NOTHING;
