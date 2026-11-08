CREATE TABLE "group_error_codes" (
	"group_id" uuid NOT NULL,
	"code" text NOT NULL,
	"label" text NOT NULL,
	CONSTRAINT "group_error_codes_group_id_code_pk" PRIMARY KEY("group_id","code")
);
--> statement-breakpoint
ALTER TABLE "group_error_codes" ADD CONSTRAINT "group_error_codes_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
INSERT INTO "group_error_codes" ("group_id", "code", "label")
SELECT "groups"."id", catalog.code, catalog.label
FROM "groups" CROSS JOIN (VALUES
  ('S', 'Không đồng bộ kích thước'),
  ('K', 'Kích thước ngoài ngưỡng'),
  ('Z', 'Độ cao ngoài ngưỡng / box bị bay, bị âm đường'),
  ('H', 'Sai hướng'),
  ('J', 'Nhảy ID'),
  ('T', 'Sai kích thước'),
  ('D', 'Khoảng cách quá xa'),
  ('F', 'Thừa box'),
  ('M', 'Missing (frame bị thiếu)'),
  ('P', 'Sai vị trí (box lệch khỏi/cắt vào lidar point)'),
  ('A', 'Sai Attribute')
) AS catalog(code, label)
ON CONFLICT ("group_id", "code") DO NOTHING;
