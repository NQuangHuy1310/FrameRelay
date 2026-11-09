import assert from "node:assert/strict";
import test from "node:test";
import { eq, inArray } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { configureTestEnvironment, createTestUser } from "./auth-context";

configureTestEnvironment();

test("overview scopes aggregates by membership and assignment and deduplicates people", async () => {
  const { getDatabase } = await import("../../src/shared/server/db");
  const { getOverview } =
    await import("../../src/features/overview/server/read-service");
  const { groups, memberships } =
    await import("../../src/features/groups/assignment-schema");
  const { jobs, tasks } = await import("../../src/features/jobs/server/schema");
  const { submissions } =
    await import("../../src/features/submissions/server/schema");
  const { authUser } = await import("../../src/features/auth/identity-schema");
  const db = getDatabase();
  const groupIds: string[] = [];
  const userIds: string[] = [];
  try {
    await migrate(db, { migrationsFolder: "./drizzle" });
    const owner = await createTestUser();
    const annotator = await createTestUser();
    const qc = await createTestUser();
    const outsider = await createTestUser();
    const unassigned = await createTestUser();
    userIds.push(owner.id, annotator.id, qc.id, outsider.id, unassigned.id);
    await assert.rejects(getOverview(new Headers()), { status: 401 });
    assert.deepEqual(await getOverview(outsider.headers), {
      groups: [],
      people: 0,
    });
    for (let index = 0; index < 2; index++) {
      const [group] = await db
        .insert(groups)
        .values({ name: `Overview ${index}`, ownerId: owner.id })
        .returning();
      groupIds.push(group.id);
      const members = await db
        .insert(memberships)
        .values([
          { groupId: group.id, userId: owner.id },
          { groupId: group.id, userId: annotator.id, annotator: true },
          { groupId: group.id, userId: qc.id, qc: true },
          { groupId: group.id, userId: outsider.id, qc: true },
          { groupId: group.id, userId: unassigned.id, qc: true },
        ])
        .returning();
      const [task] = await db
        .insert(tasks)
        .values({ groupId: group.id, name: "Task" })
        .returning();
      for (const reviewer of [qc, outsider]) {
        const [job] = await db
          .insert(jobs)
          .values({
            groupId: group.id,
            taskId: task.id,
            name: "Job",
            frameEnd: 9,
            annotatorMembershipId: members.find(
              (m) => m.userId === annotator.id,
            )!.id,
            qcMembershipId: members.find((m) => m.userId === reviewer.id)!.id,
          })
          .returning();
        await db.insert(submissions).values(
          (["pending", "changes_requested", "accepted"] as const).map(
            (status) => ({
              groupId: group.id,
              jobId: job.id,
              annotatorId: annotator.id,
              qcId: reviewer.id,
              status,
              idempotencyKey: crypto.randomUUID(),
              requestHash: "test",
            }),
          ),
        );
      }
    }
    const overview = await getOverview(owner.headers);
    assert.equal(overview.people, 5);
    assert.equal(overview.groups.length, 2);
    assert.deepEqual(
      overview.groups.map(({ people, jobs, pending, feedback, reviewed }) => ({
        people,
        jobs,
        pending,
        feedback,
        reviewed,
      })),
      [0, 1].map(() => ({
        people: 5,
        jobs: 2,
        pending: 2,
        feedback: 2,
        reviewed: 2,
      })),
    );
    const assigned = await getOverview(qc.headers);
    assert.ok(
      assigned.groups.every(
        (g) =>
          g.jobs === 1 &&
          g.pending === 1 &&
          g.feedback === 1 &&
          g.reviewed === 1,
      ),
    );
    const noAssignments = await getOverview(unassigned.headers);
    assert.equal(noAssignments.groups.length, 2);
    assert.ok(
      noAssignments.groups.every(
        (group) =>
          group.jobs === 0 &&
          group.pending === 0 &&
          group.feedback === 0 &&
          group.reviewed === 0,
      ),
    );
    const annotated = await getOverview(annotator.headers);
    assert.ok(annotated.groups.every((g) => g.jobs === 2));
    await db.delete(memberships).where(eq(memberships.userId, owner.id));
    assert.deepEqual(await getOverview(owner.headers), {
      groups: [],
      people: 0,
    });
  } finally {
    if (groupIds.length) {
      await db
        .delete(submissions)
        .where(inArray(submissions.groupId, groupIds));
      await db.delete(jobs).where(inArray(jobs.groupId, groupIds));
      await db.delete(groups).where(inArray(groups.id, groupIds));
    }
    if (userIds.length)
      await db.delete(authUser).where(inArray(authUser.id, userIds));
    await db.$client.end();
  }
});
