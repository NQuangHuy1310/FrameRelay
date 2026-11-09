import assert from "node:assert/strict";
import test from "node:test";
import { eq, inArray, sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { configureTestEnvironment, createTestUser } from "./auth-context";

configureTestEnvironment();

test("Job role actions persist completion, batched submissions, corrections and atomic logs", async () => {
  const { getDatabase } = await import("../../src/shared/server/db");
  const { createGroup } =
    await import("../../src/features/groups/server/service");
  const { addMember } =
    await import("../../src/features/groups/server/membership-service");
  const { groups } =
    await import("../../src/features/groups/assignment-schema");
  const { authUser } = await import("../../src/features/auth/identity-schema");
  const { createTask } =
    await import("../../src/features/jobs/server/task-service");
  const { createJob } = await import("../../src/features/jobs/server/service");
  const { createTrack } =
    await import("../../src/features/jobs/server/track-service");
  const { jobs, tracks } =
    await import("../../src/features/jobs/server/schema");
  const { completeTrack, sendCompletedTracks, setJobBatchSettings } =
    await import("../../src/features/submissions/server/track-workflow");
  const { submissions } =
    await import("../../src/features/submissions/server/schema");
  const { updateJobCell } =
    await import("../../src/features/qc-matrix/server/job-write-service");
  const { getJobReview } =
    await import("../../src/features/qc-matrix/server/job-read-service");
  const { qcCells } =
    await import("../../src/features/qc-matrix/server/schema");
  const { activityEntries } =
    await import("../../src/features/activity/server/schema");
  const { listJobActivity } =
    await import("../../src/features/activity/server/read-service");
  const { notifications } =
    await import("../../src/features/notifications/server/schema");
  const db = getDatabase();
  const users: string[] = [];
  let groupId: string | undefined;
  let jobId: string | undefined;
  let triggerCreated = false;
  try {
    await migrate(db, { migrationsFolder: "./drizzle" });
    const owner = await createTestUser();
    users.push(owner.id);
    const annotator = await createTestUser();
    users.push(annotator.id);
    const qc = await createTestUser();
    users.push(qc.id);
    const outsider = await createTestUser();
    users.push(outsider.id);
    const group = await createGroup(owner.headers, { name: "Role actions" });
    groupId = group.id;
    await addMember(owner.headers, group.id, {
      email: annotator.email,
      annotator: true,
      qc: false,
    });
    await addMember(owner.headers, group.id, {
      email: qc.email,
      annotator: false,
      qc: true,
    });
    const task = await createTask(owner.headers, group.id, { name: "Task" });
    const job = await createJob(owner.headers, group.id, {
      taskId: task.id,
      name: "Job",
      frameEnd: 399,
      annotatorId: annotator.id,
      qcId: qc.id,
    });
    jobId = job.id;
    const one = await createTrack(annotator.headers, job.id, {
      trackKey: "1",
      ranges: [
        { start: 2, end: 4 },
        { start: 200, end: 205 },
      ],
    });
    const two = await createTrack(annotator.headers, job.id, {
      trackKey: "2",
      ranges: [{ start: 10, end: 15 }],
    });
    const three = await createTrack(annotator.headers, job.id, {
      trackKey: "3",
      ranges: [{ start: 20, end: 25 }],
    });
    const window = { startFrame: 0, endFrame: 199 };
    const initial = await getJobReview(owner.headers, job.id, window);
    assert.equal(initial.isOwner, true);
    assert.equal(initial.isAnnotator, false);
    assert.equal(initial.qcBatchSize, 1);
    assert.ok(initial.catalog.some((item) => item.code === "O"));
    await assert.rejects(getJobReview(outsider.headers, job.id, window), {
      status: 404,
    });
    await assert.rejects(listJobActivity(outsider.headers, job.id, {}), {
      status: 404,
    });
    await assert.rejects(
      setJobBatchSettings(annotator.headers, job.id, {
        qcBatchSize: 2,
        revision: 1,
      }),
      { status: 403 },
    );
    await setJobBatchSettings(owner.headers, job.id, {
      qcBatchSize: 2,
      revision: 1,
    });
    await assert.rejects(
      setJobBatchSettings(owner.headers, job.id, {
        qcBatchSize: 3,
        revision: 1,
      }),
      { status: 409 },
    );
    await assert.rejects(
      completeTrack(owner.headers, job.id, one.id, { revision: 1 }),
      { status: 403 },
    );
    await assert.rejects(
      completeTrack(qc.headers, job.id, one.id, { revision: 1 }),
      { status: 403 },
    );
    await assert.rejects(
      completeTrack(annotator.headers, job.id, one.id, { revision: 99 }),
      { status: 409 },
    );
    const reviewInput = {
      action: "review",
      trackId: one.id,
      frame: 2,
      revision: 0,
      errorCodes: ["K", "P"],
    };
    await assert.rejects(updateJobCell(qc.headers, job.id, reviewInput), {
      status: 409,
    });
    await completeTrack(annotator.headers, job.id, one.id, { revision: 1 });
    await completeTrack(annotator.headers, job.id, one.id, { revision: 1 });
    const ready = await getJobReview(qc.headers, job.id, window);
    assert.equal(ready.doneCount, 1);
    assert.equal(
      ready.tracks.find((track) => track.id === one.id)?.annotationState,
      "done",
    );
    assert.equal(
      (await db.select().from(submissions).where(eq(submissions.jobId, job.id)))
        .length,
      0,
    );
    await assert.rejects(updateJobCell(qc.headers, job.id, reviewInput), {
      status: 409,
    });
    await Promise.all([
      completeTrack(annotator.headers, job.id, two.id, { revision: 1 }),
      completeTrack(annotator.headers, job.id, two.id, { revision: 1 }),
    ]);
    assert.equal(
      (await db.select().from(submissions).where(eq(submissions.jobId, job.id)))
        .length,
      1,
    );
    assert.equal(
      (
        await db
          .select()
          .from(notifications)
          .where(eq(notifications.jobId, job.id))
      ).length,
      1,
    );
    await assert.rejects(updateJobCell(owner.headers, job.id, reviewInput), {
      status: 403,
    });
    await assert.rejects(
      updateJobCell(annotator.headers, job.id, reviewInput),
      { status: 403 },
    );
    await assert.rejects(
      updateJobCell(qc.headers, job.id, { ...reviewInput, frame: 5 }),
      { status: 400 },
    );
    await assert.rejects(
      updateJobCell(qc.headers, job.id, {
        ...reviewInput,
        errorCodes: ["INVALID"],
      }),
      { status: 400 },
    );
    await updateJobCell(qc.headers, job.id, reviewInput);
    await updateJobCell(qc.headers, job.id, reviewInput);
    await assert.rejects(
      updateJobCell(qc.headers, job.id, { ...reviewInput, errorCodes: ["S"] }),
      { status: 409 },
    );
    const stored = (await getJobReview(annotator.headers, job.id, window))
      .cells[0];
    assert.deepEqual(stored.result.errorCodes, ["K", "P"]);
    assert.equal(stored.revision, 1);
    const fix = { action: "fix", trackId: one.id, frame: 2, revision: 1 };
    await assert.rejects(updateJobCell(qc.headers, job.id, fix), {
      status: 403,
    });
    await updateJobCell(annotator.headers, job.id, fix);
    await updateJobCell(annotator.headers, job.id, fix);
    const fixed = (await getJobReview(qc.headers, job.id, window)).cells[0];
    assert.equal(fixed.resolution, "fixed");
    assert.deepEqual(fixed.result.errorCodes, ["K", "P"]);
    await assert.rejects(
      updateJobCell(qc.headers, job.id, { ...reviewInput, errorCodes: ["S"] }),
      { status: 409 },
    );
    await updateJobCell(qc.headers, job.id, {
      action: "verify",
      trackId: one.id,
      frame: 2,
      revision: 2,
    });
    assert.equal(
      (await getJobReview(owner.headers, job.id, window)).cells[0].resolution,
      "verified",
    );
    await updateJobCell(qc.headers, job.id, {
      ...reviewInput,
      frame: 3,
      errorCodes: [],
    });
    const cells = (await getJobReview(qc.headers, job.id, window)).cells;
    assert.equal(
      cells.find((cell) => cell.frame === 3)?.result.review,
      "reviewed",
    );
    assert.ok(!cells.some((cell) => cell.frame === 4));
    await completeTrack(annotator.headers, job.id, three.id, { revision: 1 });
    const sendKey = crypto.randomUUID();
    await sendCompletedTracks(annotator.headers, job.id, {
      idempotencyKey: sendKey,
    });
    await sendCompletedTracks(annotator.headers, job.id, {
      idempotencyKey: sendKey,
    });
    assert.equal(
      (await db.select().from(submissions).where(eq(submissions.jobId, job.id)))
        .length,
      2,
    );
    const activity = await listJobActivity(owner.headers, job.id, {});
    assert.equal(
      activity.items.filter((entry) => entry.action === "track.completed")
        .length,
      3,
    );
    assert.equal(
      activity.items.filter((entry) => entry.action === "correction.reported")
        .length,
      1,
    );
    assert.equal(
      activity.items.filter((entry) => entry.action === "qc.cell.updated")
        .length,
      2,
    );
    assert.ok(
      activity.items.every((entry) => entry.actorName && entry.createdAt),
    );
    const page = await listJobActivity(owner.headers, job.id, { limit: 2 });
    assert.ok(page.next);
    const next = await listJobActivity(owner.headers, job.id, {
      after: page.next,
      limit: 2,
    });
    assert.ok(
      next.items.every(
        (entry) => !page.items.some((previous) => previous.id === entry.id),
      ),
    );
    await assert.rejects(
      listJobActivity(owner.headers, job.id, { after: crypto.randomUUID() }),
      { status: 400 },
    );
    const filteredIds: string[] = [];
    let after: string | undefined;
    do {
      const filtered = await listJobActivity(owner.headers, job.id, {
        action: "track.completed",
        actorId: annotator.id,
        limit: 1,
        after,
      });
      assert.equal(filtered.items.length, 1);
      assert.equal(filtered.total, 3);
      assert.equal(filtered.items[0].action, "track.completed");
      filteredIds.push(filtered.items[0].id);
      after = filtered.next ?? undefined;
    } while (after);
    assert.equal(filteredIds.length, 3);
    assert.equal(new Set(filteredIds).size, 3);
    const empty = await listJobActivity(owner.headers, job.id, {
      action: "feedback.sent",
    });
    assert.deepEqual(empty.items, []);
    assert.equal(empty.total, 0);
    assert.equal(empty.next, null);
    assert.deepEqual(empty.actors, activity.actors);
    assert.deepEqual(
      new Set(activity.actors.map((actor) => actor.id)),
      new Set([owner.id, annotator.id, qc.id]),
    );
    const combined = await listJobActivity(owner.headers, job.id, {
      actorId: qc.id,
      action: "track.completed",
    });
    assert.equal(combined.total, 0);
    assert.deepEqual(combined.actors, activity.actors);
    const byActor = await listJobActivity(owner.headers, job.id, {
      actorId: qc.id,
    });
    assert.ok(byActor.total > 0);
    assert.ok(byActor.items.every((entry) => entry.actorId === qc.id));
    const absent = await listJobActivity(owner.headers, job.id, {
      actorId: outsider.id,
    });
    assert.equal(absent.total, 0);
    assert.deepEqual(absent.items, []);
    await assert.rejects(
      listJobActivity(owner.headers, job.id, { actorId: "" }),
    );
    await assert.rejects(
      listJobActivity(owner.headers, job.id, { action: "invalid" }),
    );
    await assert.rejects(
      listJobActivity(outsider.headers, job.id, { action: "track.completed" }),
      { status: 404 },
    );
    const objectJob = await createJob(owner.headers, group.id, {
      taskId: task.id,
      name: "Objects",
      frameEnd: 29,
      objectCount: 120,
      annotatorId: annotator.id,
      qcId: qc.id,
    });
    try {
      const objectWindow = { startFrame: 0, endFrame: 29 };
      await assert.rejects(
        getJobReview(outsider.headers, objectJob.id, objectWindow),
        { status: 404 },
      );
      const pages = await Promise.all([
        getJobReview(owner.headers, objectJob.id, objectWindow),
        getJobReview(annotator.headers, objectJob.id, objectWindow),
      ]);
      assert.deepEqual(
        pages[0].tracks.map((track) => track.id),
        pages[1].tracks.map((track) => track.id),
      );
      assert.deepEqual(
        pages[0].tracks.map((track) => track.trackKey),
        Array.from({ length: 50 }, (_, i) => String(i + 1)),
      );
      assert.deepEqual(pages[0].tracks[0].ranges, [{ start: 0, end: 29 }]);
      const second = await getJobReview(qc.headers, objectJob.id, {
        ...objectWindow,
        afterTrackId: pages[0].next,
      });
      assert.equal(second.tracks[0].trackKey, "51");
      assert.equal(second.tracks.at(-1)?.trackKey, "100");
      const third = await getJobReview(owner.headers, objectJob.id, {
        ...objectWindow,
        afterTrackId: second.next,
      });
      assert.equal(third.tracks.length, 20);
      assert.equal(third.tracks.at(-1)?.trackKey, "120");
      assert.equal(third.next, null);
      await completeTrack(annotator.headers, objectJob.id, third.tracks[0].id, {
        revision: 1,
      });
      const refreshed = await getJobReview(qc.headers, objectJob.id, {
        ...objectWindow,
        afterTrackId: second.next,
      });
      assert.equal(refreshed.tracks[0].annotationState, "submitted");
      assert.equal(refreshed.tracks[0].reviewOpen, true);
    } finally {
      await db
        .delete(notifications)
        .where(eq(notifications.jobId, objectJob.id));
      await db
        .delete(activityEntries)
        .where(eq(activityEntries.jobId, objectJob.id));
      await db.delete(submissions).where(eq(submissions.jobId, objectJob.id));
      await db.delete(tracks).where(eq(tracks.jobId, objectJob.id));
      await db.delete(jobs).where(eq(jobs.id, objectJob.id));
    }
    const rollback = await createTrack(annotator.headers, job.id, {
      trackKey: "rollback",
      ranges: [{ start: 1, end: 2 }],
    });
    await db.execute(
      sql`CREATE FUNCTION m28_reject_activity() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW.action = 'track.completed' THEN RAISE EXCEPTION 'simulated log failure'; END IF; RETURN NEW; END $$`,
    );
    await db.execute(
      sql`CREATE TRIGGER m28_reject_activity BEFORE INSERT ON activity_entries FOR EACH ROW EXECUTE FUNCTION m28_reject_activity()`,
    );
    triggerCreated = true;
    await assert.rejects(
      completeTrack(annotator.headers, job.id, rollback.id, { revision: 1 }),
    );
    assert.equal(
      (await db.select().from(tracks).where(eq(tracks.id, rollback.id)))[0]
        .annotationState,
      "draft",
    );
  } finally {
    if (triggerCreated)
      await db.execute(
        sql`DROP TRIGGER m28_reject_activity ON activity_entries`,
      );
    await db.execute(sql`DROP FUNCTION IF EXISTS m28_reject_activity()`);
    if (jobId) {
      await db.delete(qcCells).where(eq(qcCells.jobId, jobId));
      await db.delete(notifications).where(eq(notifications.jobId, jobId));
      await db.delete(activityEntries).where(eq(activityEntries.jobId, jobId));
      await db.delete(submissions).where(eq(submissions.jobId, jobId));
      await db.delete(tracks).where(eq(tracks.jobId, jobId));
      await db.delete(jobs).where(eq(jobs.id, jobId));
    }
    if (groupId) await db.delete(groups).where(eq(groups.id, groupId));
    if (users.length)
      await db.delete(authUser).where(inArray(authUser.id, users));
    await db.$client.end();
  }
});
