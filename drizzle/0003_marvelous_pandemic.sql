CREATE TABLE "jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"name" text NOT NULL,
	"frame_start" integer DEFAULT 0 NOT NULL,
	"frame_end" integer NOT NULL,
	"annotator_membership_id" uuid NOT NULL,
	"qc_membership_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "jobs_group_id_unique" UNIQUE("group_id","id"),
	CONSTRAINT "jobs_frame_bounds" CHECK ("jobs"."frame_start" >= 0 AND "jobs"."frame_end" >= "jobs"."frame_start"),
	CONSTRAINT "jobs_distinct_pair" CHECK ("jobs"."annotator_membership_id" <> "jobs"."qc_membership_id")
);
--> statement-breakpoint
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_annotator_membership_fk" FOREIGN KEY ("group_id","annotator_membership_id") REFERENCES "public"."group_memberships"("group_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_qc_membership_fk" FOREIGN KEY ("group_id","qc_membership_id") REFERENCES "public"."group_memberships"("group_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "jobs_group_created_idx" ON "jobs" USING btree ("group_id","created_at","id");--> statement-breakpoint
CREATE INDEX "jobs_annotator_idx" ON "jobs" USING btree ("annotator_membership_id");--> statement-breakpoint
CREATE INDEX "jobs_qc_idx" ON "jobs" USING btree ("qc_membership_id");