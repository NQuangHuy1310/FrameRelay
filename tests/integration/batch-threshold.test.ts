import assert from "node:assert/strict";
import test from "node:test";
import { eq } from "drizzle-orm";
import { configureTestEnvironment } from "./auth-context";
import { withWorkflowFixture, type WorkflowFixture } from "./workflow-fixture";
import {
  completeTrack,
  sendCompletedTracks,
  setJobBatchSettings,
} from "../../src/features/submissions/server/track-workflow";
import { getJobReview } from "../../src/features/qc-matrix/server/job-read-service";
import { createTrack } from "../../src/features/jobs/server/track-service";
import { tracks } from "../../src/features/jobs/server/schema";
import { submissions } from "../../src/features/submissions/server/schema";

configureTestEnvironment();

function actions(f: WorkflowFixture) {
  const { headers } = f.owner;
  return {
    view: () =>
      getJobReview(headers, f.job.id, { startFrame: 0, endFrame: 99 }),
    sent: () =>
      f.db.select().from(submissions).where(eq(submissions.jobId, f.job.id)),
    add: (key: string) =>
      createTrack(headers, f.job.id, {
        trackKey: key,
        ranges: [
          { start: 0, end: 3 },
          { start: 10, end: 12 },
        ],
      }),
    threshold: async (qcBatchSize: number, revision: number) =>
      setJobBatchSettings(headers, f.job.id, { qcBatchSize, revision }),
    mark: async (
      trackId: string,
      ranges?: { start: number; end: number }[],
      state = "done",
    ) => {
      const [track] = await f.db
        .select()
        .from(tracks)
        .where(eq(tracks.id, trackId));
      return completeTrack(headers, f.job.id, trackId, {
        revision: track.revision,
        ranges,
        state,
      });
    },
    sendNow: (idempotencyKey: string) =>
      sendCompletedTracks(headers, f.job.id, { idempotencyKey }),
  };
}

async function sendsOnlyWholeIds(f: WorkflowFixture) {
  const { view, sent, add, threshold, mark, sendNow } = actions(f);
  const [one, two, three] = [await add("1"), await add("2"), await add("3")];

  // Default threshold 1: single frames no longer create one submission each.
  await mark(one.id, [{ start: 0, end: 0 }]);
  await mark(one.id, [{ start: 1, end: 3 }]);
  assert.equal((await sent()).length, 0);
  let state = await view();
  assert.deepEqual([state.batchReadyCount, state.doneCount], [0, 1]);
  await mark(one.id, [{ start: 10, end: 12 }]);
  assert.equal((await sent()).length, 1);

  await threshold(2, 1);
  await mark(two.id);
  await mark(three.id, [{ start: 0, end: 3 }]);
  assert.equal((await sent()).length, 1);
  state = await view();
  assert.deepEqual([state.batchReadyCount, state.doneCount], [1, 2]);

  // Lowering the threshold or undoing work never sends.
  await threshold(1, 2);
  await mark(three.id, [{ start: 0, end: 0 }], "draft");
  assert.equal((await sent()).length, 1);
  await mark(three.id, [{ start: 0, end: 0 }]);
  assert.equal((await sent()).length, 2);
  state = await view();
  assert.deepEqual([state.batchReadyCount, state.doneCount], [0, 1]);

  // Explicit send includes partial work; the rest later completes the ID.
  const key = crypto.randomUUID();
  await Promise.all([sendNow(key), sendNow(key)]);
  await sendNow(key);
  assert.equal((await sent()).length, 3);
  await mark(three.id, [{ start: 10, end: 11 }]);
  assert.equal((await sent()).length, 3);
  await mark(three.id, [{ start: 12, end: 12 }]);
  assert.equal((await sent()).length, 4);
}

test("the threshold counts whole IDs and send-now includes partial IDs", async () => {
  await withWorkflowFixture(sendsOnlyWholeIds);
});
