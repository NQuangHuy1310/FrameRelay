import "server-only";
import { eq, sql } from "drizzle-orm";
import { getDatabase } from "@/shared/server/db";
import { groups, memberships } from "./schema";

// The caller must obtain userId from a verified session.
export async function readOverviewGroups(userId: string) {
  return getDatabase()
    .select({
      id: groups.id,
      name: groups.name,
      people: sql<number>`(select count(*)::int from group_memberships m where m.group_id = ${groups.id})`,
      totalPeople: sql<number>`(select count(distinct m.user_id)::int
        from group_memberships m where exists (
          select 1 from group_memberships actor
          where actor.group_id = m.group_id and actor.user_id = ${userId}
        ))`,
    })
    .from(groups)
    .innerJoin(memberships, eq(memberships.groupId, groups.id))
    .where(eq(memberships.userId, userId))
    .orderBy(groups.createdAt, groups.id);
}
