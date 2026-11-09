import assert from "node:assert/strict";
import test from "node:test";
import { eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { configureTestEnvironment, createTestUser } from "./auth-context";

configureTestEnvironment();

test("group creation is atomic; access and lists are scoped to current membership", async () => {
  const { getDatabase } = await import("../../src/shared/server/db");
  const { createGroup, listGroups, getGroup } =
    await import("../../src/features/groups/server/service");
  const { getErrorCatalog } =
    await import("../../src/features/groups/server/error-catalog");
  const { requireGroupAccess } =
    await import("../../src/features/groups/server/access");
  const { groups, memberships } =
    await import("../../src/features/groups/server/schema");
  const { authUser } = await import("../../src/features/auth/identity-schema");
  const db = getDatabase();
  const users: string[] = [];
  try {
    await migrate(db, { migrationsFolder: "./drizzle" });
    const owner = await createTestUser();
    const outsider = await createTestUser();
    users.push(owner.id, outsider.id);
    const group = await createGroup(owner.headers, { name: " Nhóm thử " });
    assert.equal(group.name, "Nhóm thử");
    assert.equal((await getErrorCatalog(owner.headers, group.id)).length, 11);
    await assert.rejects(getErrorCatalog(outsider.headers, group.id), {
      status: 404,
    });
    assert.equal((await getGroup(owner.headers, group.id)).isOwner, true);
    assert.ok(
      (await listGroups(owner.headers)).some((item) => item.id === group.id),
    );
    assert.deepEqual(await listGroups(outsider.headers), []);
    await assert.rejects(getGroup(outsider.headers, group.id), { status: 404 });
    await assert.rejects(createGroup(new Headers(), { name: "Unauthorized" }), {
      name: "AuthenticationError",
    });
    await assert.rejects(createGroup(owner.headers, { name: " " }), {
      name: "ZodError",
    });
    await db
      .insert(memberships)
      .values({ groupId: group.id, userId: outsider.id, qc: true });
    assert.equal(
      (await requireGroupAccess(outsider.headers, group.id)).qc,
      true,
    );
    assert.equal((await getGroup(outsider.headers, group.id)).isOwner, false);
    await assert.rejects(
      db.insert(memberships).values({ groupId: group.id, userId: outsider.id }),
    );
    await db.delete(memberships).where(eq(memberships.userId, outsider.id));
    await assert.rejects(getGroup(outsider.headers, group.id), { status: 404 });
    const rollbackId = crypto.randomUUID();
    await assert.rejects(
      db.transaction(async (tx) => {
        await tx
          .insert(groups)
          .values({ id: rollbackId, name: "Rollback", ownerId: owner.id });
        await tx.insert(memberships).values([
          { groupId: rollbackId, userId: owner.id },
          { groupId: rollbackId, userId: owner.id },
        ]);
      }),
    );
    assert.equal(
      (await db.select().from(groups).where(eq(groups.id, rollbackId))).length,
      0,
    );
  } finally {
    for (const id of users) {
      await db.delete(groups).where(eq(groups.ownerId, id));
      await db.delete(authUser).where(eq(authUser.id, id));
    }
    await db.$client.end();
  }
});
