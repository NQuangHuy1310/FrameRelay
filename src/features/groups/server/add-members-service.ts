import "server-only";
import { eq, inArray } from "drizzle-orm";
import { authUser } from "@/features/auth/identity-schema";
import { requireSession } from "@/features/auth/server/session";
import { getDatabase } from "@/shared/server/db";
import { RequestError } from "@/shared/server/errors";
import { addMembersSchema, groupIdSchema } from "../schemas";
import { lockGroup, readMembership, requireOwner } from "./access";
import { memberships } from "./schema";

export async function addMembers(
  headers: Headers,
  inputGroup: unknown,
  input: unknown,
) {
  const { user } = await requireSession(headers);
  const groupId = groupIdSchema.parse(inputGroup);
  const values = addMembersSchema.parse(input);
  const emails = [...new Set([...values.annotatorEmails, ...values.qcEmails])];
  return getDatabase().transaction(async (tx) => {
    await lockGroup(tx, groupId);
    requireOwner(await readMembership(tx, groupId, user.id));
    const users = await tx
      .select({ id: authUser.id, email: authUser.email })
      .from(authUser)
      .where(inArray(authUser.email, emails));
    if (users.length !== emails.length)
      throw new RequestError(
        400,
        "Có tài khoản không còn tồn tại. Kiểm tra lại danh sách.",
      );
    const current = await tx
      .select({ userId: memberships.userId })
      .from(memberships)
      .where(eq(memberships.groupId, groupId));
    if (
      users.some((target) =>
        current.some((member) => member.userId === target.id),
      )
    ) {
      throw new RequestError(
        409,
        "Có tài khoản đã thuộc nhóm. Vui lòng tải lại danh sách.",
      );
    }
    return tx
      .insert(memberships)
      .values(
        users.map((target) => ({
          groupId,
          userId: target.id,
          annotator: values.annotatorEmails.includes(target.email),
          qc: values.qcEmails.includes(target.email),
        })),
      )
      .returning({ id: memberships.id });
  });
}
