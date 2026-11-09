import "server-only";
import { eq } from "drizzle-orm";
import { getDatabase } from "@/shared/server/db";
import { readMembership, requireGroupAccess } from "./access";
import { groupErrorCodes } from "./schema";

export async function getErrorCatalog(headers: Headers, groupId: unknown) {
  const access = await requireGroupAccess(headers, groupId);
  return getDatabase()
    .select({ code: groupErrorCodes.code, label: groupErrorCodes.label })
    .from(groupErrorCodes)
    .where(eq(groupErrorCodes.groupId, access.groupId))
    .orderBy(groupErrorCodes.code);
}

// Public transactional read contract for a verified actor.
export async function readErrorCatalog(
  tx: import("@/shared/server/db/types").DatabaseTransaction,
  userId: string,
  groupId: string,
) {
  await readMembership(tx, groupId, userId);
  return tx
    .select({ code: groupErrorCodes.code, label: groupErrorCodes.label })
    .from(groupErrorCodes)
    .where(eq(groupErrorCodes.groupId, groupId))
    .orderBy(groupErrorCodes.code);
}
