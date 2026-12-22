import assert from "node:assert/strict";
import test from "node:test";
import { eq, inArray } from "drizzle-orm";
import { configureTestEnvironment } from "./auth-context";
import { withWorkflowFixture, type WorkflowFixture } from "./workflow-fixture";
import { sendCompletedTracks } from "../../src/features/submissions/server/track-workflow";
import { getJobReview } from "../../src/features/qc-matrix/server/job-read-service";
import { tracks, trackRanges } from "../../src/features/jobs/server/schema";
import {
  submissionRanges,
  submissions,
} from "../../src/features/submissions/server/schema";
import { notifications } from "../../src/features/notifications/server/schema";

configureTestEnvironment();

async function sendsEveryWaitingId(f: WorkflowFixture) {
  const { headers } = f.owner;
  const view = () =>
    getJobReview(headers, f.job.id, { startFrame: 0, endFrame: 99 });
  const sent = () =>
    f.db.select().from(submissions).where(eq(submissions.jobId, f.job.id));
  const sendNow = (idempotencyKey: string) =>
    sendCompletedTracks(headers, f.job.id, { idempotencyKey });
  const rows = await f.db
    .insert(tracks)
    .values(
      Array.from({ length: 120 }, (_, index) => ({
        jobId: f.job.id,
        trackKey: String(index + 100),
        className: "",
        annotationState: "done" as const,
        readyRanges: [
          { start: 0, end: 0 },
          { start: 2, end: 2 },
        ],
      })),
    )
    .returning();
  await f.db
    .insert(trackRanges)
    .values(
      rows.map((row) => ({ trackId: row.id, frameStart: 0, frameEnd: 5 })),
    );
  assert.equal((await view()).doneCount, 120);

  // A failure in a later batch leaves no earlier batch behind.
  const last = rows
    .map((row) => row.id)
    .sort()
    .at(-1)!;
  await f.db
    .update(tracks)
    .set({ readyRanges: [{ start: 90, end: 90 }] })
    .where(eq(tracks.id, last));
  await assert.rejects(sendNow(crypto.randomUUID()));
  assert.equal((await sent()).length, 0);
  assert.equal((await view()).doneCount, 120);
  await f.db
    .update(tracks)
    .set({ readyRanges: [{ start: 0, end: 0 }] })
    .where(eq(tracks.id, last));

  const key = crypto.randomUUID();
  await sendNow(key);
  await sendNow(key);
  const batches = await sent();
  assert.equal(batches.length, 3);
  assert.equal((await view()).doneCount, 0);
  const ranges = await f.db
    .select()
    .from(submissionRanges)
    .where(
      inArray(
        submissionRanges.submissionId,
        batches.map((batch) => batch.id),
      ),
    );
  assert.equal(new Set(ranges.map((range) => range.trackId)).size, 120);
  const events = await f.db
    .select()
    .from(notifications)
    .where(eq(notifications.jobId, f.job.id));
  assert.equal(events.length, 3);
}

test("send-now delivers more than 50 waiting IDs atomically", async () => {
  await withWorkflowFixture(sendsEveryWaitingId);
});
