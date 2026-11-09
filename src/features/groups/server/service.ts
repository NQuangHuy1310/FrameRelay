import "server-only";
import { eq } from "drizzle-orm";
import { authUser } from "@/features/auth/identity-schema";
import { requireSession } from "@/features/auth/server/session";
import { getDatabase } from "@/shared/server/db";
import { createGroupSchema } from "../schemas";
import { DEFAULT_ERROR_CODES } from "../default-error-codes";
import { groups, memberships, groupErrorCodes } from "./schema";
import { requireGroupAccess } from "./access";

export async function createGroup(headers: Headers, input: unknown) {
  const { user } = await requireSession(headers);
  const { name } = createGroupSchema.parse(input);
  return getDatabase().transaction(async (tx) => {
    const [group] = await tx
      .insert(groups)
      .values({ name, ownerId: user.id })
      .returning();
    await tx.insert(memberships).values({ groupId: group.id, userId: user.id });
    await tx
      .insert(groupErrorCodes)
      .values(
        DEFAULT_ERROR_CODES.map((entry) => ({ ...entry, groupId: group.id })),
      );
    return group;
  });
}

export async function listGroups(headers: Headers) {
  const { user } = await requireSession(headers);
  return getDatabase()
    .select({
      id: groups.id,
      name: groups.name,
      ownerId: groups.ownerId,
      annotator: memberships.annotator,
      qc: memberships.qc,
    })
    .from(groups)
    .innerJoin(memberships, eq(memberships.groupId, groups.id))
    .where(eq(memberships.userId, user.id))
    .orderBy(groups.createdAt, groups.id);
}

export async function getGroup(headers: Headers, groupId: unknown) {
  const access = await requireGroupAccess(headers, groupId);
  const members = await getDatabase()
    .select({
      id: memberships.id,
      userId: authUser.id,
      name: authUser.name,
      annotator: memberships.annotator,
      qc: memberships.qc,
      hasAssignments: memberships.hasAssignments,
    })
    .from(memberships)
    .innerJoin(authUser, eq(authUser.id, memberships.userId))
    .where(eq(memberships.groupId, access.groupId))
    .orderBy(memberships.createdAt, memberships.id);
  return { ...access, members };
}
