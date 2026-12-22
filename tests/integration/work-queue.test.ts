import assert from "node:assert/strict";
import test from "node:test";
import { eq } from "drizzle-orm";
import { configureTestEnvironment } from "./auth-context";
import { withWorkflowFixture } from "./workflow-fixture";
import {
  completeTrack,
  sendCompletedTracks,
} from "../../src/features/submissions/server/track-workflow";
import { updateJobCell } from "../../src/features/qc-matrix/server/job-write-service";
import { listWorkQueue } from "../../src/features/submissions/server/work-queue-service";
import { workSummaryCtes } from "../../src/features/qc-matrix/server/work-queue-contract";
import { qcCells } from "../../src/features/qc-matrix/server/schema";
import { memberships } from "../../src/features/groups/assignment-schema";
import {
  listNotifications,
  markNotificationRead,
} from "../../src/features/notifications/server/service";
import { submissions } from "../../src/features/submissions/server/schema";
import { tracks } from "../../src/features/jobs/server/schema";
import { createJob } from "../../src/features/jobs/server/service";
import { createTrack } from "../../src/features/jobs/server/track-service";

configureTestEnvironment();
const queue = (headers: Headers, query: unknown = {}) =>
  listWorkQueue(headers, query, workSummaryCtes);
test("work queue counts sparse submitted scopes and keeps work independent from read/status", async () => {
  await withWorkflowFixture(async (f) => {
    try {
      for (const frame of [20, 22, 24]) {
        const [track] = await f.db
          .select()
          .from(tracks)
          .where(eq(tracks.id, f.track.id));
        await completeTrack(f.owner.headers, f.job.id, f.track.id, {
          revision: track.revision,
          ranges: [{ start: frame, end: frame + 1 }],
          state: "done",
        });
        await sendCompletedTracks(f.owner.headers, f.job.id, {
          idempotencyKey: crypto.randomUUID(),
        });
      }
      let page = await queue(f.qc.headers);
      assert.equal(page.totals.action, 1);
      assert.equal(page.items.length, 1);
      assert.equal(page.items[0].firstReview, 6);
      assert.equal(page.items[0].submissionCount, 3);
      assert.equal(page.items[0].target?.frame, 20);
      const notification = (await listNotifications(f.qc.headers, {})).items[0];
      await markNotificationRead(f.qc.headers, notification.id);
      assert.equal((await queue(f.qc.headers)).items[0].firstReview, 6);
      await updateJobCell(f.qc.headers, f.job.id, {
        action: "review",
        trackId: f.track.id,
        frame: 20,
        revision: 0,
        errorCodes: ["P", "T"],
      });
      assert.equal(
        (await queue(f.owner.headers, { mode: "fix" })).items[0].open,
        1,
      );
      await updateJobCell(f.owner.headers, f.job.id, {
        action: "fix",
        trackId: f.track.id,
        frame: 20,
        revision: 1,
      });
      assert.equal(
        (await queue(f.owner.headers, { mode: "fix" })).items.length,
        0,
      );
      assert.equal((await queue(f.qc.headers)).items[0].fixed, 1);
      await updateJobCell(f.qc.headers, f.job.id, {
        action: "verify",
        trackId: f.track.id,
        frame: 20,
        revision: 2,
      });
      for (const frame of [21, 22, 23, 24, 25])
        await updateJobCell(f.qc.headers, f.job.id, {
          action: "review",
          trackId: f.track.id,
          frame,
          revision: 0,
          errorCodes: [],
        });
      assert.equal((await queue(f.qc.headers)).items.length, 0);
      assert.equal(
        (await queue(f.owner.headers, { mode: "sent" })).items[0]
          .submissionCount,
        3,
      );
      assert.ok(
        (
          await f.db
            .select()
            .from(submissions)
            .where(eq(submissions.jobId, f.job.id))
        ).every((s) => s.status === "pending"),
      );
      const outsider = await f.newUser();
      assert.equal((await queue(outsider.headers)).totals.action, 0);
      await assert.rejects(queue(f.qc.headers, { after: "bad" }), {
        status: 400,
      });
      assert.equal(
        (await queue(f.qc.headers, { search: "absent" })).items.length,
        0,
      );
      const job = await createJob(f.owner.headers, f.group.id, {
        taskId: f.job.taskId,
        name: "Large sparse job",
        frameEnd: 2147483647,
        annotatorId: f.owner.id,
        qcId: f.qc.id,
      });
      const track = await createTrack(f.owner.headers, job.id, {
        trackKey: "1",
        ranges: [{ start: 0, end: 2147483647 }],
      });
      await completeTrack(f.owner.headers, job.id, track.id, { revision: 1 });
      page = await queue(f.qc.headers);
      assert.equal(page.items[0].firstReview, 2147483648);

      for (const name of ["Queue two", "Queue three"]) {
        const extra = await createJob(f.owner.headers, f.group.id, {
          taskId: f.job.taskId,
          name,
          frameEnd: 99,
          annotatorId: f.owner.id,
          qcId: f.qc.id,
        });
        const row = await createTrack(f.owner.headers, extra.id, {
          trackKey: "1",
          ranges: [{ start: 0, end: 0 }],
        });
        await completeTrack(f.owner.headers, extra.id, row.id, { revision: 1 });
      }
      const first = await queue(f.qc.headers, { limit: 1 });
      assert.equal(first.items.length, 1);
      assert.equal(first.totals.qc, 3);
      assert.ok(first.next);
      const second = await queue(f.qc.headers, { limit: 1, after: first.next });
      assert.equal(second.totals.qc, 3);
      assert.notEqual(first.items[0].id, second.items[0].id);
      const third = await queue(f.qc.headers, { limit: 1, after: second.next });
      assert.equal(third.next, null);
      assert.equal(
        new Set([first.items[0].id, second.items[0].id, third.items[0].id])
          .size,
        3,
      );
      assert.equal(
        (
          await queue(f.qc.headers, {
            search: "Queue",
            task: "Workflow",
            group: "Workflow",
          })
        ).totals.qc,
        2,
      );
      await f.db
        .update(memberships)
        .set({ qc: false })
        .where(eq(memberships.userId, f.qc.id));
      assert.equal((await queue(f.qc.headers)).items.length, 0);
    } finally {
      await f.db.delete(qcCells).where(eq(qcCells.groupId, f.group.id));
    }
  });
});
