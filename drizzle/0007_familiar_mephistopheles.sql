CREATE TYPE "public"."submission_status" AS ENUM('pending', 'changes_requested', 'accepted');--> statement-breakpoint
CREATE TABLE "submission_ranges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"job_id" uuid NOT NULL,
	"submission_id" uuid NOT NULL,
	"track_id" uuid NOT NULL,
	"frame_start" integer NOT NULL,
	"frame_end" integer NOT NULL,
	CONSTRAINT "submission_ranges_start_unique" UNIQUE("submission_id","track_id","frame_start"),
	CONSTRAINT "submission_ranges_bounds" CHECK ("submission_ranges"."frame_start" >= 0 AND "submission_ranges"."frame_end" >= "submission_ranges"."frame_start")
);
--> statement-breakpoint
CREATE TABLE "submissions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"job_id" uuid NOT NULL,
	"annotator_id" text NOT NULL,
	"qc_id" text NOT NULL,
	"idempotency_key" uuid NOT NULL,
	"request_hash" text NOT NULL,
	"status" "submission_status" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "submissions_job_id_unique" UNIQUE("job_id","id"),
	CONSTRAINT "submissions_idempotency_unique" UNIQUE("job_id","annotator_id","idempotency_key")
);
--> statement-breakpoint
ALTER TABLE "submission_ranges" ADD CONSTRAINT "submission_ranges_submission_fk" FOREIGN KEY ("job_id","submission_id") REFERENCES "public"."submissions"("job_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submission_ranges" ADD CONSTRAINT "submission_ranges_track_fk" FOREIGN KEY ("job_id","track_id") REFERENCES "public"."job_tracks"("job_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_annotator_id_auth_users_id_fk" FOREIGN KEY ("annotator_id") REFERENCES "public"."auth_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_qc_id_auth_users_id_fk" FOREIGN KEY ("qc_id") REFERENCES "public"."auth_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_job_scope_fk" FOREIGN KEY ("group_id","job_id") REFERENCES "public"."jobs"("group_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "submission_ranges_overlap_idx" ON "submission_ranges" USING btree ("job_id","track_id","frame_start","frame_end");--> statement-breakpoint
CREATE INDEX "submissions_qc_inbox_idx" ON "submissions" USING btree ("qc_id","status","created_at","id");--> statement-breakpoint
CREATE INDEX "submissions_annotator_sent_idx" ON "submissions" USING btree ("annotator_id","created_at","id");