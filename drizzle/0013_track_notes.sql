CREATE TABLE "job_track_notes" (
	"track_id" uuid NOT NULL,
	"role" text NOT NULL,
	"content" text NOT NULL,
	"revision" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "job_track_notes_track_id_role_pk" PRIMARY KEY("track_id","role"),
	CONSTRAINT "track_notes_role_valid" CHECK ("job_track_notes"."role" in ('annotator', 'qc')),
	CONSTRAINT "track_notes_length_valid" CHECK (char_length("job_track_notes"."content") <= 1000),
	CONSTRAINT "track_notes_revision_valid" CHECK ("job_track_notes"."revision" > 0)
);
--> statement-breakpoint
ALTER TABLE "job_track_notes" ADD CONSTRAINT "job_track_notes_track_id_job_tracks_id_fk" FOREIGN KEY ("track_id") REFERENCES "public"."job_tracks"("id") ON DELETE cascade ON UPDATE no action;