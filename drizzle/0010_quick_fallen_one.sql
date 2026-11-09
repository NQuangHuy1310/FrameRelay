ALTER TABLE "jobs" ADD COLUMN "object_count" integer;--> statement-breakpoint
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_object_count_positive" CHECK ("jobs"."object_count" > 0);