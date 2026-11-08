CREATE TABLE "track_ranges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"track_id" uuid NOT NULL,
	"frame_start" integer NOT NULL,
	"frame_end" integer NOT NULL,
	CONSTRAINT "track_ranges_start_unique" UNIQUE("track_id","frame_start"),
	CONSTRAINT "track_ranges_bounds" CHECK ("track_ranges"."frame_start" >= 0 AND "track_ranges"."frame_end" >= "track_ranges"."frame_start")
);
--> statement-breakpoint
CREATE TABLE "job_tracks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"job_id" uuid NOT NULL,
	"track_key" text NOT NULL,
	"class_name" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tracks_job_key_unique" UNIQUE("job_id","track_key"),
	CONSTRAINT "tracks_job_id_unique" UNIQUE("job_id","id")
);
--> statement-breakpoint
ALTER TABLE "track_ranges" ADD CONSTRAINT "track_ranges_track_id_job_tracks_id_fk" FOREIGN KEY ("track_id") REFERENCES "public"."job_tracks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "job_tracks" ADD CONSTRAINT "job_tracks_job_id_jobs_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "tracks_job_cursor_idx" ON "job_tracks" USING btree ("job_id","id");