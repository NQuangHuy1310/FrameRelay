import "server-only";
import { asc } from "drizzle-orm";
import { authUser } from "@/features/auth/identity-schema";
import { requireSession } from "@/features/auth/server/session";
import { getDatabase } from "@/shared/server/db";

export async function listMemberOptions(headers: Headers) {
  await requireSession(headers);
  return getDatabase()
    .select({ id: authUser.id, name: authUser.name, email: authUser.email })
    .from(authUser)
    .orderBy(asc(authUser.email), asc(authUser.id));
}
