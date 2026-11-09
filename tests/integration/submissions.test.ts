import assert from "node:assert/strict";
import test from "node:test";
import { eq } from "drizzle-orm";
import { configureTestEnvironment } from "./auth-context";
import { withWorkflowFixture, type WorkflowFixture } from "./workflow-fixture";
import { createSubmission } from "../../src/features/submissions/server/service";
import {
  submissions,
  submissionRanges,
} from "../../src/features/submissions/server/schema";
import { notifications } from "../../src/features/notifications/server/schema";
import { activityEntries } from "../../src/features/activity/server/schema";

configureTestEnvironment();

async function verifyAtomicFailure(f: WorkflowFixture, input: object) {
  const activityBefore = await f.db
    .select()
    .from(activityEntries)
    .where(eq(activityEntries.jobId, f.job.id));
  const constraint = `test_notification_failure_${crypto.randomUUID().replaceAll("-", "")}`;
  assert.match(f.qc.id, /^[a-f0-9-]+$/);
  await f.db.$client.query(
    `ALTER TABLE notifications ADD CONSTRAINT ${constraint} CHECK (recipient_id <> '${f.qc.id}') NOT VALID`,
  );
  try {
    await assert.rejects(createSubmission(f.owner.headers, f.job.id, input));
    assert.equal(
      (
        await f.db
          .select()
          .from(submissions)
          .where(eq(submissions.jobId, f.job.id))
      ).length,
      0,
    );
    assert.equal(
      (
        await f.db
          .select()
          .from(submissionRanges)
          .where(eq(submissionRanges.jobId, f.job.id))
      ).length,
      0,
    );
    assert.equal(
      (
        await f.db
          .select()
          .from(activityEntries)
          .where(eq(activityEntries.jobId, f.job.id))
      ).length,
      activityBefore.length,
    );
    assert.equal(
      (
        await f.db
          .select()
          .from(notifications)
          .where(eq(notifications.jobId, f.job.id))
      ).length,
      0,
    );
  } finally {
    await f.db.$client.query(
      `ALTER TABLE notifications DROP CONSTRAINT ${constraint}`,
    );
  }
}

test("submission retry, pending overlap and concurrent writes are atomic", async () => {
  await withWorkflowFixture(async (f) => {
    const input = {
      idempotencyKey: crypto.randomUUID(),
      items: [{ trackId: f.track.id, ranges: [{ start: 20, end: 40 }] }],
    };
    await verifyAtomicFailure(f, input);
    const [first, duplicate] = await Promise.all([
      createSubmission(f.owner.headers, f.job.id, input),
      createSubmission(f.owner.headers, f.job.id, input),
    ]);
    assert.equal(first.id, duplicate.id);
    const retry = await createSubmission(f.owner.headers, f.job.id, {
      ...input,
      items: [
        {
          trackId: f.track.id,
          ranges: [
            { start: 26, end: 40 },
            { start: 20, end: 25 },
          ],
        },
      ],
    });
    assert.equal(retry.id, first.id);
    await assert.rejects(
      createSubmission(f.owner.headers, f.job.id, {
        ...input,
        items: [{ trackId: f.track.id, ranges: [{ start: 20, end: 41 }] }],
      }),
      { status: 409 },
    );
    await assert.rejects(createSubmission(f.qc.headers, f.job.id, input), {
      status: 403,
    });
    await assert.rejects(
      createSubmission(f.owner.headers, f.job.id, {
        ...input,
        idempotencyKey: crypto.randomUUID(),
        items: [{ trackId: f.track.id, ranges: [{ start: 30, end: 50 }] }],
      }),
      {
        status: 409,
        code: "PENDING_OVERLAP",
        details: {
          submissionId: first.id,
          trackId: f.track.id,
          trackKey: f.track.trackKey,
          startFrame: 30,
          endFrame: 40,
        },
      },
    );
    await createSubmission(f.owner.headers, f.job.id, {
      idempotencyKey: crypto.randomUUID(),
      items: [{ trackId: f.track.id, ranges: [{ start: 41, end: 45 }] }],
    });
    const concurrent = await Promise.allSettled(
      [0, 1].map(() =>
        createSubmission(f.owner.headers, f.job.id, {
          idempotencyKey: crypto.randomUUID(),
          items: [{ trackId: f.track.id, ranges: [{ start: 50, end: 55 }] }],
        }),
      ),
    );
    assert.equal(
      concurrent.filter((result) => result.status === "fulfilled").length,
      1,
    );
    assert.equal(
      (
        concurrent.find(
          (result) => result.status === "rejected",
        ) as PromiseRejectedResult
      ).reason.status,
      409,
    );
    const records = await f.db
      .select()
      .from(submissions)
      .where(eq(submissions.jobId, f.job.id));
    const events = await f.db
      .select()
      .from(notifications)
      .where(eq(notifications.jobId, f.job.id));
    assert.equal(records.length, 3);
    assert.equal(events.length, 3);
    assert.equal(
      (
        await f.db
          .select()
          .from(activityEntries)
          .where(eq(activityEntries.jobId, f.job.id))
      ).filter((entry) => entry.action === "submission.sent").length,
      3,
    );
    assert.ok(
      events.every(
        (event) =>
          event.recipientId === f.qc.id && event.kind === "submission.ready",
      ),
    );
    await assert.rejects(
      createSubmission(f.owner.headers, f.job.id, {
        idempotencyKey: crypto.randomUUID(),
        items: [{ trackId: f.track.id, ranges: [{ start: 61, end: 62 }] }],
      }),
      { status: 400 },
    );
  });
});
