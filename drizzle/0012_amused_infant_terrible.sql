ALTER TABLE "job_tracks" ADD COLUMN "ready_ranges" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "job_tracks" ADD COLUMN "sent_ranges" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
UPDATE job_tracks t SET ready_ranges = COALESCE((SELECT jsonb_agg(jsonb_build_object('start', frame_start, 'end', frame_end) ORDER BY frame_start) FROM track_ranges WHERE track_id = t.id), '[]'::jsonb) WHERE annotation_state = 'done';
--> statement-breakpoint
UPDATE job_tracks t SET sent_ranges = COALESCE((SELECT jsonb_agg(jsonb_build_object('start', frame_start, 'end', frame_end) ORDER BY frame_start) FROM track_ranges WHERE track_id = t.id), '[]'::jsonb) WHERE annotation_state = 'submitted';
