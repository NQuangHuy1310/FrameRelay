import "server-only";
import { eq, sql } from "drizzle-orm";
import { authUser } from "@/features/auth/identity-schema";
import { requireSession } from "@/features/auth/server/session";
import { getDatabase } from "@/shared/server/db";
import { createGroupSchema } from "../schemas";
import { DEFAULT_ERROR_CODES } from "../default-error-codes";
import { groups, memberships, groupErrorCodes } from "./schema";
import { requireGroupAccess } from "./access";
import { resolveInitialMembers } from "./initial-members";

export async function createGroup(headers: Headers, input: unknown) {
  const { user } = await requireSession(headers);
  const { name, annotatorEmails, qcEmails } = createGroupSchema.parse(input);
  return getDatabase().transaction(async (tx) => {
    const members = await resolveInitialMembers(
      tx,
      user.id,
      annotatorEmails,
      qcEmails,
    );
    const [group] = await tx
      .insert(groups)
      .values({ name, ownerId: user.id })
      .returning();
    await tx
      .insert(memberships)
      .values(members.map((member) => ({ ...member, groupId: group.id })));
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
      isOwner: sql<boolean>`${groups.ownerId} = ${user.id}`,
      ownerName: authUser.name,
      createdAt: groups.createdAt,
      memberCount: sql<number>`(select count(*)::int from group_memberships m where m.group_id = ${groups.id})`,
      annotatorCount: sql<number>`(select count(*)::int from group_memberships m where m.group_id = ${groups.id} and m.annotator)`,
      qcCount: sql<number>`(select count(*)::int from group_memberships m where m.group_id = ${groups.id} and m.qc)`,
      memberPreview: sql<{ name: string }[]>`coalesce((
        select json_agg(preview) from (
          select u.name from group_memberships m
          join auth_users u on u.id = m.user_id
          where m.group_id = ${groups.id}
          order by m.created_at, m.id limit 4
        ) preview
      ), '[]'::json)`,
      annotator: memberships.annotator,
      qc: memberships.qc,
    })
    .from(groups)
    .innerJoin(memberships, eq(memberships.groupId, groups.id))
    .innerJoin(authUser, eq(authUser.id, groups.ownerId))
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
