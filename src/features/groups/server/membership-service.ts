import "server-only";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { authUser } from "@/features/auth/identity-schema";
import { requireSession } from "@/features/auth/server/session";
import { getDatabase } from "@/shared/server/db";
import { RequestError } from "@/shared/server/errors";
import {
  addMemberSchema,
  groupIdSchema,
  changeMemberRolesSchema,
} from "../schemas";
import {
  lockGroup,
  readMembership,
  requireOwner,
  type GroupTransaction,
} from "./access";
import { memberships } from "./schema";

async function editableMember(
  tx: GroupTransaction,
  groupId: string,
  memberId: string,
  ownerId: string,
) {
  const [member] = await tx
    .select()
    .from(memberships)
    .where(and(eq(memberships.groupId, groupId), eq(memberships.id, memberId)));
  if (!member) throw new RequestError(404, "Không tìm thấy thành viên.");
  if (member.hasAssignments)
    throw new RequestError(
      409,
      "Thành viên đã được gán Job; không thể đổi vai trò, loại khỏi nhóm hoặc rời nhóm.",
    );
  return { ...member, isOwner: member.userId === ownerId };
}

export async function addMember(
  headers: Headers,
  inputId: unknown,
  input: unknown,
) {
  const { user } = await requireSession(headers);
  const groupId = groupIdSchema.parse(inputId);
  const values = addMemberSchema.parse(input);
  return getDatabase().transaction(async (tx) => {
    await lockGroup(tx, groupId);
    requireOwner(await readMembership(tx, groupId, user.id));
    const [target] = await tx
      .select({ id: authUser.id })
      .from(authUser)
      .where(eq(authUser.email, values.email));
    if (!target)
      throw new RequestError(404, "Chưa có tài khoản với email này.");
    const [member] = await tx
      .insert(memberships)
      .values({
        groupId,
        userId: target.id,
        annotator: values.annotator,
        qc: values.qc,
      })
      .onConflictDoNothing()
      .returning();
    if (!member)
      throw new RequestError(409, "Tài khoản đã là thành viên nhóm.");
    return { id: member.id };
  });
}

export async function changeMemberRoles(
  headers: Headers,
  inputId: unknown,
  inputMember: unknown,
  input: unknown,
) {
  const { user } = await requireSession(headers);
  const groupId = groupIdSchema.parse(inputId);
  const memberId = z.uuid().parse(inputMember);
  const roles = changeMemberRolesSchema.parse(input);
  return getDatabase().transaction(async (tx) => {
    const group = await lockGroup(tx, groupId);
    requireOwner(await readMembership(tx, groupId, user.id));
    const member = await editableMember(tx, groupId, memberId, group.ownerId);
    if (!member.isOwner && !roles.annotator && !roles.qc)
      throw new RequestError(400, "Chọn ít nhất một vai trò.");
    await tx
      .update(memberships)
      .set(roles)
      .where(eq(memberships.id, member.id));
  });
}

export async function removeMember(
  headers: Headers,
  inputId: unknown,
  inputMember: unknown,
) {
  const { user } = await requireSession(headers);
  const groupId = groupIdSchema.parse(inputId);
  const memberId = z.uuid().parse(inputMember);
  return getDatabase().transaction(async (tx) => {
    const group = await lockGroup(tx, groupId);
    const actor = await readMembership(tx, groupId, user.id);
    const member = await editableMember(tx, groupId, memberId, group.ownerId);
    if (member.isOwner)
      throw new RequestError(403, "Người tạo nhóm không thể rời nhóm.");
    if (member.userId !== user.id) requireOwner(actor);
    await tx.delete(memberships).where(eq(memberships.id, member.id));
  });
}
