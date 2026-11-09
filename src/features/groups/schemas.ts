import { z } from "zod";

export const groupIdSchema = z.uuid();
export const memberOptionSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
});
const initialEmailsSchema = z
  .array(z.string().trim().toLowerCase())
  .max(50, "Mỗi vai trò tối đa 50 email.")
  .refine(
    (emails) =>
      emails.every((email) => z.email().max(254).safeParse(email).success),
    "Có email không hợp lệ. Kiểm tra lại danh sách.",
  )
  .default([]);
export const createGroupSchema = z
  .object({
    name: z.string().trim().min(1, "Nhập tên nhóm.").max(100),
    annotatorEmails: initialEmailsSchema,
    qcEmails: initialEmailsSchema,
  })
  .superRefine((values, context) => {
    const annotators = new Set(values.annotatorEmails);
    if (values.qcEmails.some((email) => annotators.has(email))) {
      for (const path of ["annotatorEmails", "qcEmails"]) {
        context.addIssue({
          code: "custom",
          path: [path],
          message: "Một thành viên chỉ được chọn làm Annotator hoặc QC.",
        });
      }
    }
  });
export const memberRolesSchema = z.object({
  annotator: z.boolean(),
  qc: z.boolean(),
});
export const changeMemberRolesSchema = memberRolesSchema.refine(
  (roles) => !(roles.annotator && roles.qc),
  "Một thành viên chỉ được chọn làm Annotator hoặc QC.",
);
export const addMemberSchema = memberRolesSchema
  .extend({ email: z.email().max(254).trim().toLowerCase() })
  .refine((value) => value.annotator || value.qc, "Chọn ít nhất một vai trò.")
  .refine(
    (value) => !(value.annotator && value.qc),
    "Một thành viên chỉ được chọn làm Annotator hoặc QC.",
  );

export const groupSummarySchema = z.object({
  id: z.uuid(),
  name: z.string(),
  ownerId: z.string(),
  ownerName: z.string(),
  isOwner: z.boolean(),
  createdAt: z.iso.datetime(),
  memberCount: z.number().int().nonnegative(),
  annotatorCount: z.number().int().nonnegative(),
  qcCount: z.number().int().nonnegative(),
  memberPreview: z.array(z.object({ name: z.string() })).max(4),
  annotator: z.boolean(),
  qc: z.boolean(),
});
export const groupMemberSchema = memberRolesSchema.extend({
  id: z.uuid(),
  userId: z.string(),
  name: z.string(),
  hasAssignments: z.boolean(),
  jobs: z
    .array(
      z.object({
        id: z.uuid(),
        name: z.string(),
        taskName: z.string(),
        frameStart: z.number().int().nonnegative(),
        frameEnd: z.number().int().nonnegative(),
        role: z.enum(["Annotator", "QC"]),
      }),
    )
    .default([]),
});
export const groupDetailSchema = memberRolesSchema.extend({
  id: z.uuid(),
  groupId: z.uuid(),
  name: z.string(),
  ownerId: z.string(),
  userId: z.string(),
  isOwner: z.boolean(),
  members: z.array(groupMemberSchema),
});
export type GroupDetail = z.infer<typeof groupDetailSchema>;
export type GroupSummary = z.infer<typeof groupSummarySchema>;
export type MemberOption = z.infer<typeof memberOptionSchema>;
export type GroupMember = z.infer<typeof groupMemberSchema>;

export const addMembersSchema = z
  .object({
    annotatorEmails: initialEmailsSchema,
    qcEmails: initialEmailsSchema,
  })
  .superRefine((values, context) => {
    if (!values.annotatorEmails.length && !values.qcEmails.length) {
      context.addIssue({
        code: "custom",
        path: ["annotatorEmails"],
        message: "Chọn ít nhất một thành viên.",
      });
    }
    if (
      values.qcEmails.some((email) => values.annotatorEmails.includes(email))
    ) {
      context.addIssue({
        code: "custom",
        path: ["qcEmails"],
        message: "Một thành viên chỉ được chọn làm Annotator hoặc QC.",
      });
    }
  });
