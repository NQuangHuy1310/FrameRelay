import assert from "node:assert/strict";
import test from "node:test";
import { eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { configureTestEnvironment, createTestUser } from "./auth-context";

configureTestEnvironment();

test("batch members validates owner and exclusive roles, rolls back incomplete selections", async () => {
  const { getDatabase } = await import("../../src/shared/server/db");
  const { createGroup, getGroup } =
    await import("../../src/features/groups/server/service");
  const { addMembers } =
    await import("../../src/features/groups/server/add-members-service");
  const { groups } =
    await import("../../src/features/groups/assignment-schema");
  const { authUser } = await import("../../src/features/auth/identity-schema");
  const db = getDatabase();
  const users: Awaited<ReturnType<typeof createTestUser>>[] = [];
  try {
    await migrate(db, { migrationsFolder: "./drizzle" });
    for (let index = 0; index < 3; index++) users.push(await createTestUser());
    const [owner, annotator, qc] = users;
    const group = await createGroup(owner.headers, { name: "Batch test" });
    await assert.rejects(
      addMembers(annotator.headers, group.id, {
        annotatorEmails: [annotator.email],
      }),
      { status: 404 },
    );
    await assert.rejects(
      addMembers(owner.headers, group.id, {
        annotatorEmails: [annotator.email],
        qcEmails: [annotator.email],
      }),
    );
    await assert.rejects(
      addMembers(owner.headers, group.id, {
        annotatorEmails: [annotator.email],
        qcEmails: ["missing@example.test"],
      }),
      { status: 400 },
    );
    assert.equal((await getGroup(owner.headers, group.id)).members.length, 1);
    const added = await addMembers(owner.headers, group.id, {
      annotatorEmails: [annotator.email],
      qcEmails: [qc.email],
    });
    assert.equal(added.length, 2);
    const members = (await getGroup(owner.headers, group.id)).members;
    assert.equal(
      members.find((row) => row.userId === annotator.id)?.annotator,
      true,
    );
    assert.equal(members.find((row) => row.userId === qc.id)?.qc, true);
    await assert.rejects(
      addMembers(qc.headers, group.id, { annotatorEmails: [owner.email] }),
      { status: 403 },
    );
    await assert.rejects(
      addMembers(owner.headers, group.id, { qcEmails: [qc.email] }),
      { status: 409 },
    );
  } finally {
    for (const user of users)
      await db.delete(groups).where(eq(groups.ownerId, user.id));
    for (const user of users)
      await db.delete(authUser).where(eq(authUser.id, user.id));
    await db.$client.end();
  }
});
