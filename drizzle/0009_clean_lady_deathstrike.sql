CREATE TABLE "tasks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tasks_group_id_unique" UNIQUE("group_id","id")
);
--> statement-breakpoint
ALTER TABLE "jobs" ADD COLUMN "task_id" uuid;
--> statement-breakpoint
INSERT INTO "tasks" ("group_id", "name")
SELECT DISTINCT "group_id", 'Công việc hiện có' FROM "jobs";
--> statement-breakpoint
UPDATE "jobs" SET "task_id" = "tasks"."id"
FROM "tasks" WHERE "tasks"."group_id" = "jobs"."group_id";
--> statement-breakpoint
ALTER TABLE "jobs" ALTER COLUMN "task_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "tasks_group_created_idx" ON "tasks" USING btree ("group_id","created_at","id");--> statement-breakpoint
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_task_group_fk" FOREIGN KEY ("group_id","task_id") REFERENCES "public"."tasks"("group_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "jobs_task_idx" ON "jobs" USING btree ("task_id");