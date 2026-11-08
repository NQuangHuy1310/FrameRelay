import { z } from "zod";

export const groupIdSchema = z.uuid();
export const createGroupSchema = z.object({ name: z.string().trim().min(1, "Nhập tên nhóm.").max(100) });
export const memberRolesSchema = z.object({ annotator: z.boolean(), qc: z.boolean() });
export const addMemberSchema = memberRolesSchema.extend({ email: z.email().max(254).trim().toLowerCase() })
  .refine((value) => value.annotator || value.qc, "Chọn ít nhất một vai trò.");
