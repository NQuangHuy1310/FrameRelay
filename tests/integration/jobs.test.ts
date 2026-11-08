import assert from "node:assert/strict";
import test from "node:test";
import { eq, inArray } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { configureTestEnvironment, createTestUser } from "./auth-context";

configureTestEnvironment();

test("Job creation validates owner and roles; assignment lock is atomic and database enforces bounds/pair", async () => {
  const { getDatabase } = await import("../../src/shared/server/db");
  const { createGroup } = await import("../../src/features/groups/server/service");
  const { addMember, changeMemberRoles } = await import("../../src/features/groups/server/membership-service");
  const { reserveAssignments } = await import("../../src/features/groups/server/assignment-contract");
  const { groups, memberships } = await import("../../src/features/groups/assignment-schema");
  const { createJob } = await import("../../src/features/jobs/server/service");
  const { jobs } = await import("../../src/features/jobs/server/schema");
  const { authUser } = await import("../../src/features/auth/identity-schema");
  const db = getDatabase();
  const users: string[] = [];
  const groupIds: string[] = [];
  try {
    await migrate(db, { migrationsFolder: "./drizzle" });
    const owner = await createTestUser();
    const qc = await createTestUser();
    users.push(owner.id, qc.id);
    const group = await createGroup(owner.headers, { name: "Job test" });
    groupIds.push(group.id);
    const [ownerMember] = await db.select().from(memberships).where(eq(memberships.groupId, group.id));
    await changeMemberRoles(owner.headers, group.id, ownerMember.id, { annotator: true, qc: false });
    const qcMember = await addMember(owner.headers, group.id, { email: qc.email, annotator: false, qc: true });
    const values = { name: "Job", frameStart: 0, frameEnd: 99, annotatorId: owner.id, qcId: qc.id };
    await assert.rejects(createJob(qc.headers, group.id, values), { status: 403 });
    await assert.rejects(createJob(owner.headers, group.id, { ...values, annotatorId: qc.id, qcId: owner.id }), { status: 400 });
    await assert.rejects(db.transaction(async (tx) => {
      const pair = await reserveAssignments(tx, group.id, owner.id, owner.id, qc.id);
      await tx.insert(jobs).values({ ...pair, groupId: group.id, name: "Invalid", frameEnd: -1 });
    }));
    const before = await db.select().from(memberships).where(eq(memberships.groupId, group.id));
    assert.ok(before.every((member) => !member.hasAssignments));
    const job = await createJob(owner.headers, group.id, values);
    assert.equal(job.frameEnd, 99);
    const after = await db.select().from(memberships).where(eq(memberships.groupId, group.id));
    assert.ok(after.every((member) => member.hasAssignments));
    await assert.rejects(changeMemberRoles(owner.headers, group.id, qcMember.id, { annotator: true, qc: true }), { status: 409 });
    await assert.rejects(db.insert(jobs).values({ ...job, id: crypto.randomUUID(), qcMembershipId: ownerMember.id }));
    await assert.rejects(db.insert(jobs).values({ ...job, id: crypto.randomUUID(), qcMembershipId: crypto.randomUUID() }));
  } finally {
    if (groupIds.length) await db.delete(jobs).where(inArray(jobs.groupId, groupIds));
    for (const id of users) {
      await db.delete(groups).where(eq(groups.ownerId, id));
      await db.delete(authUser).where(eq(authUser.id, id));
    }
    await db.$client.end();
  }
});
