import assert from "node:assert/strict";
import test from "node:test";
import { eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { configureTestEnvironment, createTestUser } from "./auth-context";

configureTestEnvironment();

test("only owner manages roles; members leave before assignment and locked members retain roles", async () => {
  const { getDatabase } = await import("../../src/shared/server/db");
  const { createGroup, getGroup } =
    await import("../../src/features/groups/server/service");
  const { addMember, changeMemberRoles, removeMember } =
    await import("../../src/features/groups/server/membership-service");
  const { groups, memberships } =
    await import("../../src/features/groups/server/schema");
  const { authUser } = await import("../../src/features/auth/identity-schema");
  const db = getDatabase();
  const users: string[] = [];
  try {
    await migrate(db, { migrationsFolder: "./drizzle" });
    const owner = await createTestUser();
    const target = await createTestUser();
    const outsider = await createTestUser();
    users.push(owner.id, target.id, outsider.id);
    const group = await createGroup(owner.headers, { name: "Roles test" });
    const values = { email: target.email, annotator: true, qc: false };
    await assert.rejects(addMember(outsider.headers, group.id, values), {
      status: 404,
    });
    await assert.rejects(
      addMember(owner.headers, group.id, { ...values, qc: true }),
      { name: "ZodError" },
    );
    const member = await addMember(owner.headers, group.id, values);
    await assert.rejects(
      changeMemberRoles(owner.headers, group.id, member.id, {
        annotator: true,
        qc: true,
      }),
      { name: "ZodError" },
    );
    await assert.rejects(
      addMember(target.headers, group.id, { ...values, email: outsider.email }),
      { status: 403 },
    );
    await assert.rejects(addMember(owner.headers, group.id, values), {
      status: 409,
    });
    await assert.rejects(
      addMember(owner.headers, group.id, {
        ...values,
        email: `${crypto.randomUUID()}@example.test`,
      }),
      { status: 404 },
    );
    await changeMemberRoles(owner.headers, group.id, member.id, {
      annotator: false,
      qc: true,
    });
    assert.equal((await getGroup(target.headers, group.id)).annotator, false);
    await assert.rejects(
      changeMemberRoles(target.headers, group.id, member.id, {
        annotator: true,
        qc: false,
      }),
      { status: 403 },
    );
    await assert.rejects(
      changeMemberRoles(owner.headers, group.id, member.id, {
        annotator: false,
        qc: false,
      }),
      { status: 400 },
    );
    await db
      .update(memberships)
      .set({ hasAssignments: true })
      .where(eq(memberships.id, member.id));
    await assert.rejects(
      changeMemberRoles(owner.headers, group.id, member.id, {
        annotator: true,
        qc: false,
      }),
      { status: 409 },
    );
    await assert.rejects(removeMember(target.headers, group.id, member.id), {
      status: 409,
    });
    await db
      .update(memberships)
      .set({ hasAssignments: false })
      .where(eq(memberships.id, member.id));
    await removeMember(target.headers, group.id, member.id);
    await assert.rejects(getGroup(target.headers, group.id), { status: 404 });
    const ownerMember = (await getGroup(owner.headers, group.id)).members.find(
      (item) => item.userId === owner.id,
    )!;
    await assert.rejects(
      removeMember(owner.headers, group.id, ownerMember.id),
      { status: 403 },
    );
  } finally {
    for (const id of users) {
      await db.delete(groups).where(eq(groups.ownerId, id));
      await db.delete(authUser).where(eq(authUser.id, id));
    }
    await db.$client.end();
  }
});
