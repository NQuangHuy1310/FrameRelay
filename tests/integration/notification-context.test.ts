import assert from "node:assert/strict";
import test from "node:test";
import { eq } from "drizzle-orm";
import { getNotificationFeed } from "../../src/app/notification-feed";
import { configureTestEnvironment } from "./auth-context";
import { withWorkflowFixture } from "./workflow-fixture";
import { authUser } from "../../src/features/auth/identity-schema";
import { memberships } from "../../src/features/groups/assignment-schema";
import { createTask } from "../../src/features/jobs/server/task-service";
import { createJob } from "../../src/features/jobs/server/service";
import { createTrack } from "../../src/features/jobs/server/track-service";
import { createSubmission } from "../../src/features/submissions/server/service";
import { markNotificationRead } from "../../src/features/notifications/server/service";
import { readNotificationContexts } from "../../src/features/submissions/server/notification-context-contract";

configureTestEnvironment();

test("notification context identifies each Job and pair without exposing unrelated submissions", async () => {
  await withWorkflowFixture(async (f) => {
    await f.db
      .update(authUser)
      .set({ name: "Nguyễn An" })
      .where(eq(authUser.id, f.owner.id));
    await f.db
      .update(authUser)
      .set({ name: "Trần Bình" })
      .where(eq(authUser.id, f.qc.id));
    const task = await createTask(f.owner.headers, f.group.id, {
      name: "Task thứ hai",
    });
    const job = await createJob(f.owner.headers, f.group.id, {
      taskId: task.id,
      name: "Job thứ hai",
      frameEnd: 99,
      annotatorId: f.owner.id,
      qcId: f.qc.id,
    });
    const track = await createTrack(f.owner.headers, job.id, {
      trackKey: "8",
      ranges: [{ start: 0, end: 9 }],
    });
    for (const [jobId, trackId] of [
      [f.job.id, f.track.id],
      [job.id, track.id],
    ]) {
      await createSubmission(f.owner.headers, jobId, {
        idempotencyKey: crypto.randomUUID(),
        items: [
          {
            trackId,
            ranges: [
              {
                start: jobId === job.id ? 0 : 20,
                end: jobId === job.id ? 9 : 25,
              },
            ],
          },
        ],
      });
    }
    const page = await getNotificationFeed(f.qc.headers, { limit: 1 });
    assert.deepEqual(page.items[0].context, {
      jobName: "Job thứ hai",
      taskName: "Task thứ hai",
      groupName: "Workflow test",
      annotatorName: "Nguyễn An",
      qcName: "Trần Bình",
      status: "pending",
    });
    assert.ok(page.next);
    const older = await getNotificationFeed(f.qc.headers, {
      before: page.next,
      limit: 1,
    });
    assert.equal(older.items[0].context?.jobName, "Workflow job");
    assert.equal(older.items[0].context?.taskName, "Workflow task");
    await markNotificationRead(f.qc.headers, page.items[0].id);
    const reread = await getNotificationFeed(f.qc.headers, { limit: 1 });
    assert.ok(reread.items[0].readAt);
    assert.deepEqual(reread.items[0].context, page.items[0].context);
    const outsider = await f.newUser();
    const ids = [
      page.items[0].payload.submissionId,
      older.items[0].payload.submissionId,
    ];
    assert.equal(
      (await readNotificationContexts(outsider.headers, ids)).size,
      0,
    );
    assert.equal(
      (await getNotificationFeed(outsider.headers, {})).items.length,
      0,
    );
    await f.db
      .update(memberships)
      .set({ qc: false })
      .where(eq(memberships.userId, f.qc.id));
    assert.equal((await readNotificationContexts(f.qc.headers, ids)).size, 0);
    assert.equal((await getNotificationFeed(f.qc.headers, {})).items.length, 0);
  });
});
