import { z } from "zod";

export const groupIdSchema = z.uuid();
export const createGroupSchema = z.object({
  name: z.string().trim().min(1, "Nhập tên nhóm.").max(100),
});
export const memberRolesSchema = z.object({
  annotator: z.boolean(),
  qc: z.boolean(),
});
export const addMemberSchema = memberRolesSchema
  .extend({ email: z.email().max(254).trim().toLowerCase() })
  .refine((value) => value.annotator || value.qc, "Chọn ít nhất một vai trò.");

export const groupSummarySchema = z.object({
  id: z.uuid(),
  name: z.string(),
  ownerId: z.string(),
  annotator: z.boolean(),
  qc: z.boolean(),
});
export const groupMemberSchema = memberRolesSchema.extend({
  id: z.uuid(),
  userId: z.string(),
  name: z.string(),
  hasAssignments: z.boolean(),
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
export type GroupMember = z.infer<typeof groupMemberSchema>;
