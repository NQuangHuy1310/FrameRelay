import assert from "node:assert/strict";
import test from "node:test";
import { eq } from "drizzle-orm";
import { configureTestEnvironment } from "./auth-context";
import { withWorkflowFixture } from "./workflow-fixture";
import {
  completeTrack,
  sendCompletedTracks,
  setJobBatchSettings,
} from "../../src/features/submissions/server/track-workflow";
import { getJobReview } from "../../src/features/qc-matrix/server/job-read-service";
import { updateJobCell } from "../../src/features/qc-matrix/server/job-write-service";
import { createTrack } from "../../src/features/jobs/server/track-service";
import { jobs } from "../../src/features/jobs/server/schema";
import { submissionRanges } from "../../src/features/submissions/server/schema";

configureTestEnvironment();

test("partial annotation sends only completed ranges and preserves QC across multiple submissions", async () => {
  await withWorkflowFixture(async (f) => {
    const view = () =>
      getJobReview(f.owner.headers, f.job.id, { startFrame: 0, endFrame: 99 });
    await setJobBatchSettings(f.owner.headers, f.job.id, {
      revision: 1,
      qcBatchSize: 2,
    });
    const progress = async (
      ranges: { start: number; end: number }[],
      state = "done",
    ) => {
      const { tracks } = await view();
      return completeTrack(f.owner.headers, f.job.id, f.track.id, {
        revision: tracks[0].revision,
        ranges,
        state,
      });
    };
    await assert.rejects(
      completeTrack(f.qc.headers, f.job.id, f.track.id, {
        revision: 1,
        ranges: [{ start: 20, end: 20 }],
      }),
      { status: 403 },
    );
    await assert.rejects(progress([{ start: 19, end: 21 }]), { status: 400 });
    await progress([{ start: 20, end: 25 }]);
    assert.equal((await view()).doneCount, 1);
    assert.equal((await view()).cells.length, 0);
    await assert.rejects(
      completeTrack(f.owner.headers, f.job.id, f.track.id, {
        revision: 1,
        ranges: [{ start: 30, end: 30 }],
      }),
      { status: 409 },
    );
    await progress([{ start: 22, end: 24 }], "draft");
    assert.deepEqual((await view()).tracks[0].readyRanges, [
      { start: 20, end: 21 },
      { start: 25, end: 25 },
    ]);
    const key = crypto.randomUUID();
    await sendCompletedTracks(f.owner.headers, f.job.id, {
      idempotencyKey: key,
    });
    await sendCompletedTracks(f.owner.headers, f.job.id, {
      idempotencyKey: key,
    });
    const first = await f.db
      .select()
      .from(submissionRanges)
      .where(eq(submissionRanges.jobId, f.job.id));
    assert.equal(first.length, 2);
    assert.deepEqual(
      first.map((range) => [range.frameStart, range.frameEnd]).sort(),
      [
        [20, 21],
        [25, 25],
      ],
    );
    await updateJobCell(f.qc.headers, f.job.id, {
      action: "review",
      trackId: f.track.id,
      frame: 20,
      revision: 0,
      errorCodes: ["K"],
    });
    await assert.rejects(
      updateJobCell(f.qc.headers, f.job.id, {
        action: "review",
        trackId: f.track.id,
        frame: 22,
        revision: 0,
        errorCodes: [],
      }),
      { status: 400 },
    );
    await assert.rejects(progress([{ start: 20, end: 20 }], "draft"), {
      status: 409,
    });
    await progress([{ start: 30, end: 31 }]);
    await sendCompletedTracks(f.owner.headers, f.job.id, {
      idempotencyKey: crypto.randomUUID(),
    });
    await updateJobCell(f.qc.headers, f.job.id, {
      action: "review",
      trackId: f.track.id,
      frame: 30,
      revision: 0,
      errorCodes: [],
    });
    await updateJobCell(f.owner.headers, f.job.id, {
      action: "fix",
      trackId: f.track.id,
      frame: 20,
      revision: 1,
    });
    const after = await view();
    assert.equal(after.cells.length, 2);
    assert.deepEqual(
      after.cells.find((cell) => cell.frame === 20)?.result.errorCodes,
      ["K"],
    );
    assert.equal(
      after.cells.find((cell) => cell.frame === 20)?.resolution,
      "fixed",
    );
    assert.notEqual(after.cells[0].submissionId, after.cells[1].submissionId);
    const all = after.tracks[0];
    await completeTrack(f.owner.headers, f.job.id, f.track.id, {
      revision: all.revision,
    });
    assert.deepEqual((await view()).tracks[0].readyRanges, [
      { start: 22, end: 24 },
      { start: 26, end: 29 },
      { start: 32, end: 60 },
    ]);
    await f.db
      .update(jobs)
      .set({ objectCount: 7 })
      .where(eq(jobs.id, f.job.id));
    await assert.rejects(
      createTrack(f.qc.headers, f.job.id, {
        trackKey: "8",
        ranges: [{ start: 0, end: 2 }],
      }),
      { status: 403 },
    );
    const added = await createTrack(f.owner.headers, f.job.id, {
      trackKey: "8",
      ranges: [{ start: 0, end: 2 }],
    });
    assert.equal(added.annotationState, "draft");
    assert.equal(
      (await f.db.select().from(jobs).where(eq(jobs.id, f.job.id)))[0]
        .objectCount,
      8,
    );
    await assert.rejects(
      createTrack(f.owner.headers, f.job.id, {
        trackKey: "8",
        ranges: [{ start: 0, end: 2 }],
      }),
      { status: 409 },
    );
  });
});
