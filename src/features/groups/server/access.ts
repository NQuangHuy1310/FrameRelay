import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { requireSession } from "@/features/auth/server/session";
import { getDatabase } from "@/shared/server/db";
import { RequestError } from "@/shared/server/errors";
import { groupIdSchema } from "../schemas";
import { groups, memberships } from "./schema";

type Database = ReturnType<typeof getDatabase>;
export type GroupTransaction = Parameters<
  Parameters<Database["transaction"]>[0]
>[0];

export async function requireGroupAccess(headers: Headers, input: unknown) {
  const { user } = await requireSession(headers);
  return readMembership(getDatabase(), groupIdSchema.parse(input), user.id);
}

export async function readMembership(
  database: Database | GroupTransaction,
  groupId: string,
  userId: string,
) {
  const [row] = await database
    .select({
      id: memberships.id,
      groupId: groups.id,
      name: groups.name,
      ownerId: groups.ownerId,
      userId: memberships.userId,
      annotator: memberships.annotator,
      qc: memberships.qc,
    })
    .from(memberships)
    .innerJoin(groups, eq(groups.id, memberships.groupId))
    .where(
      and(eq(memberships.groupId, groupId), eq(memberships.userId, userId)),
    );
  if (!row)
    throw new RequestError(
      404,
      "Không tìm thấy nhóm hoặc bạn không có quyền truy cập.",
    );
  return { ...row, isOwner: row.ownerId === userId };
}

export async function lockGroup(database: GroupTransaction, groupId: string) {
  const [group] = await database
    .select()
    .from(groups)
    .where(eq(groups.id, groupId))
    .for("update");
  if (!group) throw new RequestError(404, "Không tìm thấy nhóm.");
  return group;
}

export function requireOwner(access: { isOwner: boolean }) {
  if (!access.isOwner)
    throw new RequestError(
      403,
      "Chỉ người tạo nhóm được thực hiện thao tác này.",
    );
}

// SQL scope for services that already obtained the actor from a verified session.
export function currentMembershipCondition(
  userId: string,
  groupColumn: import("drizzle-orm/pg-core").AnyPgColumn,
) {
  return sql`exists (select 1 from ${memberships} where ${memberships.userId} = ${userId} and ${memberships.groupId} = ${groupColumn})`;
}

export function currentRoleCondition(
  userId: string,
  groupColumn: import("drizzle-orm/pg-core").AnyPgColumn,
  memberColumn: import("drizzle-orm/pg-core").AnyPgColumn,
  role: "annotator" | "qc",
) {
  return sql`exists (select 1 from ${memberships} where ${memberships.userId} = ${userId}
    and ${memberships.groupId} = ${groupColumn} and ${memberships.id} = ${memberColumn} and ${memberships[role]} = true)`;
}
