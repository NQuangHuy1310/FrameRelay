CREATE TABLE "qc_cell_errors" (
	"cell_id" uuid NOT NULL,
	"group_id" uuid NOT NULL,
	"code" text NOT NULL,
	CONSTRAINT "qc_cell_errors_cell_id_code_pk" PRIMARY KEY("cell_id","code")
);
--> statement-breakpoint
CREATE TABLE "qc_cells" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"job_id" uuid NOT NULL,
	"submission_id" uuid NOT NULL,
	"track_id" uuid NOT NULL,
	"frame" integer NOT NULL,
	"review" text DEFAULT 'reviewed' NOT NULL,
	"resolution" text DEFAULT 'none' NOT NULL,
	"revision" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "qc_cells_region_unique" UNIQUE("submission_id","track_id","frame"),
	CONSTRAINT "qc_cells_group_id_unique" UNIQUE("group_id","id"),
	CONSTRAINT "qc_cells_frame_valid" CHECK ("qc_cells"."frame" >= 0),
	CONSTRAINT "qc_cells_revision_valid" CHECK ("qc_cells"."revision" > 0),
	CONSTRAINT "qc_cells_review_valid" CHECK ("qc_cells"."review" in ('pending', 'reviewed')),
	CONSTRAINT "qc_cells_resolution_valid" CHECK ("qc_cells"."resolution" in ('none', 'open', 'fixed', 'verified'))
);
--> statement-breakpoint
ALTER TABLE "qc_cell_errors" ADD CONSTRAINT "qc_cell_errors_cell_fk" FOREIGN KEY ("group_id","cell_id") REFERENCES "public"."qc_cells"("group_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "qc_cell_errors" ADD CONSTRAINT "qc_cell_errors_catalog_fk" FOREIGN KEY ("group_id","code") REFERENCES "public"."group_error_codes"("group_id","code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "qc_cells" ADD CONSTRAINT "qc_cells_job_fk" FOREIGN KEY ("group_id","job_id") REFERENCES "public"."jobs"("group_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "qc_cells" ADD CONSTRAINT "qc_cells_submission_fk" FOREIGN KEY ("job_id","submission_id") REFERENCES "public"."submissions"("job_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "qc_cells" ADD CONSTRAINT "qc_cells_track_fk" FOREIGN KEY ("job_id","track_id") REFERENCES "public"."job_tracks"("job_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "qc_cell_errors_group_cell_idx" ON "qc_cell_errors" USING btree ("group_id","cell_id");--> statement-breakpoint
CREATE INDEX "qc_cell_errors_catalog_idx" ON "qc_cell_errors" USING btree ("group_id","code");--> statement-breakpoint
CREATE INDEX "qc_cells_group_job_idx" ON "qc_cells" USING btree ("group_id","job_id");--> statement-breakpoint
CREATE INDEX "qc_cells_job_submission_idx" ON "qc_cells" USING btree ("job_id","submission_id");--> statement-breakpoint
CREATE INDEX "qc_cells_job_track_idx" ON "qc_cells" USING btree ("job_id","track_id");