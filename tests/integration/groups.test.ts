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
    await assert.rejects(
      createGroup(owner.headers, {
        name: "Không được kiêm vai trò",
        annotatorEmails: [owner.email.toUpperCase()],
        qcEmails: [owner.email],
      }),
      { name: "ZodError" },
    );
    const initialGroup = await createGroup(owner.headers, {
      name: "Nhóm có thành viên",
      annotatorEmails: [owner.email.toUpperCase(), owner.email],
      qcEmails: [outsider.email],
    });
    const initialDetail = await getGroup(owner.headers, initialGroup.id);
    assert.equal(initialDetail.members.length, 2);
    assert.equal(initialDetail.annotator, true);
    const initialMember = initialDetail.members.find(
      (member) => member.userId === outsider.id,
    )!;
    assert.equal(initialMember.annotator, false);
    assert.equal(initialMember.qc, true);
    const summary = (await listGroups(outsider.headers)).find(
      (item) => item.id === initialGroup.id,
    )!;
    const { listMemberOptions } =
      await import("../../src/features/groups/server/member-options");
    await assert.rejects(listMemberOptions(new Headers()), {
      name: "AuthenticationError",
    });
    const options = await listMemberOptions(owner.headers);
    assert.ok(options.some((option) => option.id === owner.id));
    assert.ok(options.some((option) => option.id === outsider.id));
    assert.deepEqual(Object.keys(options[0]).sort(), ["email", "id", "name"]);
    assert.equal(summary.memberPreview.length, 2);
    assert.equal(summary.memberCount, 2);
    assert.equal(summary.annotatorCount, 1);
    assert.equal(summary.qcCount, 1);
    assert.equal(summary.ownerName, "Test user");
    assert.ok(summary.createdAt instanceof Date);
    const before = await listGroups(owner.headers);
    await assert.rejects(
      createGroup(owner.headers, {
        name: "Không được tạo",
        annotatorEmails: [outsider.email],
        qcEmails: [`${crypto.randomUUID()}@example.test`],
      }),
      { status: 400 },
    );
    assert.deepEqual(await listGroups(owner.headers), before);
    await db.delete(groups).where(eq(groups.id, initialGroup.id));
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
