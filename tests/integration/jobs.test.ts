import assert from "node:assert/strict";
import test from "node:test";
import { eq, inArray } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { configureTestEnvironment, createTestUser } from "./auth-context";

configureTestEnvironment();

test("Job creation validates owner and roles; assignment lock is atomic and database enforces bounds/pair", async () => {
  const { getDatabase } = await import("../../src/shared/server/db");
  const { createGroup } =
    await import("../../src/features/groups/server/service");
  const { addMember, changeMemberRoles, removeMember } =
    await import("../../src/features/groups/server/membership-service");
  const { reserveAssignments } =
    await import("../../src/features/groups/server/assignment-contract");
  const { groups, memberships } =
    await import("../../src/features/groups/assignment-schema");
  const { getJob, listJobs } =
    await import("../../src/features/jobs/server/read-service");
  const { createTask, listTasks } =
    await import("../../src/features/jobs/server/task-service");
  const { createJob } = await import("../../src/features/jobs/server/service");
  const { jobs, tracks } =
    await import("../../src/features/jobs/server/schema");
  const { authUser } = await import("../../src/features/auth/identity-schema");
  const { activityEntries } =
    await import("../../src/features/activity/server/schema");
  const db = getDatabase();
  const users: string[] = [];
  const groupIds: string[] = [];
  try {
    await migrate(db, { migrationsFolder: "./drizzle" });
    const owner = await createTestUser();
    const qc = await createTestUser();
    const otherQc = await createTestUser();
    users.push(owner.id, qc.id, otherQc.id);
    const group = await createGroup(owner.headers, { name: "Job test" });
    groupIds.push(group.id);
    const [ownerMember] = await db
      .select()
      .from(memberships)
      .where(eq(memberships.groupId, group.id));
    await changeMemberRoles(owner.headers, group.id, ownerMember.id, {
      annotator: true,
      qc: false,
    });
    const qcMember = await addMember(owner.headers, group.id, {
      email: qc.email,
      annotator: false,
      qc: true,
    });
    const task = await createTask(owner.headers, group.id, { name: "Task" });
    const values = {
      taskId: task.id,
      name: "Job",
      frameStart: 0,
      frameEnd: 99,
      objectCount: 10,
      annotatorId: owner.id,
      qcId: qc.id,
    };
    await assert.rejects(createJob(qc.headers, group.id, values), {
      status: 403,
    });
    await assert.rejects(
      createJob(owner.headers, group.id, {
        ...values,
        annotatorId: qc.id,
        qcId: owner.id,
      }),
      { status: 400 },
    );
    await assert.rejects(
      db.transaction(async (tx) => {
        const pair = await reserveAssignments(
          tx,
          group.id,
          owner.id,
          owner.id,
          qc.id,
        );
        await tx.insert(jobs).values({
          ...pair,
          groupId: group.id,
          taskId: task.id,
          name: "Invalid",
          frameEnd: -1,
        });
      }),
    );
    const before = await db
      .select()
      .from(memberships)
      .where(eq(memberships.groupId, group.id));
    assert.ok(before.every((member) => !member.hasAssignments));
    await assert.rejects(
      createTask(qc.headers, group.id, { name: "Forbidden" }),
      { status: 403 },
    );
    await assert.rejects(
      createJob(owner.headers, group.id, {
        ...values,
        taskId: crypto.randomUUID(),
      }),
      { status: 404 },
    );
    const foreignGroup = await createGroup(owner.headers, {
      name: "Other group",
    });
    groupIds.push(foreignGroup.id);
    const foreignTask = await createTask(owner.headers, foreignGroup.id, {
      name: "Other task",
    });
    await assert.rejects(
      createJob(owner.headers, group.id, { ...values, taskId: foreignTask.id }),
      { status: 404 },
    );
    const afterInvalidTask = await db
      .select()
      .from(memberships)
      .where(eq(memberships.groupId, group.id));
    assert.ok(afterInvalidTask.every((member) => !member.hasAssignments));
    const job = await createJob(owner.headers, group.id, values);
    await assert.rejects(
      db
        .insert(jobs)
        .values({ ...job, id: crypto.randomUUID(), taskId: foreignTask.id }),
    );
    assert.equal(job.frameEnd, 99);
    assert.equal((await getJob(owner.headers, job.id)).job.objectCount, 10);
    assert.equal((await listJobs(owner.headers, group.id))[0].objectCount, 10);
    await assert.rejects(
      db
        .insert(jobs)
        .values({ ...job, id: crypto.randomUUID(), objectCount: 0 }),
    );
    const legacy = await createJob(owner.headers, group.id, {
      ...values,
      objectCount: undefined,
    });
    assert.equal(
      (await getJob(owner.headers, legacy.id)).job.objectCount,
      null,
    );
    await db.delete(jobs).where(eq(jobs.id, legacy.id));
    assert.equal((await getJob(qc.headers, job.id)).isQc, true);
    await addMember(owner.headers, group.id, {
      email: otherQc.email,
      annotator: false,
      qc: true,
    });
    assert.deepEqual(await listJobs(otherQc.headers, group.id), []);
    assert.deepEqual(await listTasks(otherQc.headers, group.id), []);
    await assert.rejects(getJob(otherQc.headers, job.id), { status: 404 });
    const otherJob = await createJob(owner.headers, group.id, {
      ...values,
      name: "Other job",
      qcId: otherQc.id,
    });
    assert.equal((await listJobs(owner.headers, group.id)).length, 2);
    assert.equal(otherJob.taskId, job.taskId);
    assert.equal((await listTasks(qc.headers, group.id)).length, 1);
    const emptyTask = await createTask(owner.headers, group.id, {
      name: "Empty task",
    });
    assert.equal((await listTasks(owner.headers, group.id)).length, 2);
    assert.ok(
      !(await listTasks(qc.headers, group.id)).some(
        (row) => row.id === emptyTask.id,
      ),
    );
    await assert.rejects(listTasks(otherQc.headers, foreignGroup.id), {
      status: 404,
    });
    assert.deepEqual(
      (await listJobs(qc.headers, group.id)).map((item) => item.id),
      [job.id],
    );
    assert.deepEqual(
      (await listJobs(otherQc.headers, group.id)).map((item) => item.id),
      [otherJob.id],
    );
    await verifyTracks(
      db,
      owner.headers,
      qc.headers,
      otherQc.headers,
      job.id,
      otherJob.id,
      owner.id,
    );
    const after = await db
      .select()
      .from(memberships)
      .where(eq(memberships.groupId, group.id));
    assert.ok(after.every((member) => member.hasAssignments));
    await assert.rejects(removeMember(owner.headers, group.id, qcMember.id), {
      status: 409,
    });
    await assert.rejects(removeMember(qc.headers, group.id, qcMember.id), {
      status: 409,
    });
    assert.equal((await listJobs(qc.headers, group.id))[0].taskName, "Task");
    await assert.rejects(
      changeMemberRoles(owner.headers, group.id, qcMember.id, {
        annotator: true,
        qc: false,
      }),
      { status: 409 },
    );
    await assert.rejects(
      db.insert(jobs).values({
        ...job,
        id: crypto.randomUUID(),
        qcMembershipId: ownerMember.id,
      }),
    );
    await assert.rejects(
      db.insert(jobs).values({
        ...job,
        id: crypto.randomUUID(),
        qcMembershipId: crypto.randomUUID(),
      }),
    );
  } finally {
    if (groupIds.length) {
      await db
        .delete(activityEntries)
        .where(inArray(activityEntries.groupId, groupIds));
      await db
        .delete(tracks)
        .where(
          inArray(
            tracks.jobId,
            db
              .select({ id: jobs.id })
              .from(jobs)
              .where(inArray(jobs.groupId, groupIds)),
          ),
        );
      await db.delete(jobs).where(inArray(jobs.groupId, groupIds));
    }
    for (const id of users) {
      await db.delete(groups).where(eq(groups.ownerId, id));
      await db.delete(authUser).where(eq(authUser.id, id));
    }
    await db.$client.end();
  }
});

async function verifyTracks(
  db: ReturnType<typeof import("../../src/shared/server/db").getDatabase>,
  ownerHeaders: Headers,
  qcHeaders: Headers,
  otherQcHeaders: Headers,
  jobId: string,
  otherJobId: string,
  ownerId: string,
) {
  const { createTrack, getTrackPage } =
    await import("../../src/features/jobs/server/track-service");
  const { readJobScope } =
    await import("../../src/features/jobs/server/scope-contract");
  const { trackRanges } = await import("../../src/features/jobs/server/schema");
  const trackInput = {
    trackKey: "5",
    className: "Car",
    ranges: [
      { start: 30, end: 40 },
      { start: 20, end: 29 },
      { start: 50, end: 55 },
    ],
  };
  const track = await createTrack(ownerHeaders, jobId, trackInput);
  assert.deepEqual(track.ranges, [
    { start: 20, end: 40 },
    { start: 50, end: 55 },
  ]);
  await assert.rejects(createTrack(ownerHeaders, jobId, trackInput), {
    status: 409,
  });
  await assert.rejects(
    createTrack(qcHeaders, jobId, { ...trackInput, trackKey: "6" }),
    { status: 403 },
  );
  await assert.rejects(
    createTrack(ownerHeaders, jobId, {
      ...trackInput,
      trackKey: "6",
      ranges: [{ start: 90, end: 100 }],
    }),
    { status: 400 },
  );
  await createTrack(ownerHeaders, jobId, { ...trackInput, trackKey: "6" });
  const otherTrack = await createTrack(ownerHeaders, otherJobId, trackInput);
  const scope = await db.transaction((tx) =>
    readJobScope(tx, ownerId, jobId, [track.id]),
  );
  assert.deepEqual(scope.tracks[0].ranges, track.ranges);
  await assert.rejects(
    db.transaction((tx) => readJobScope(tx, ownerId, jobId, [otherTrack.id])),
    { status: 400 },
  );
  const page = await getTrackPage(qcHeaders, jobId, { limit: 1 });
  assert.equal(page.tracks.length, 1);
  assert.ok(page.next);
  const next = await getTrackPage(qcHeaders, jobId, {
    limit: 1,
    after: page.next,
  });
  assert.equal(next.tracks.length, 1);
  assert.notEqual(next.tracks[0].id, page.tracks[0].id);
  assert.equal(next.next, null);
  await assert.rejects(getTrackPage(otherQcHeaders, jobId, {}), {
    status: 404,
  });
  await assert.rejects(
    db
      .insert(trackRanges)
      .values({ trackId: track.id, frameStart: 10, frameEnd: 9 }),
  );
}
