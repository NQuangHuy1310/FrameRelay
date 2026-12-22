import assert from "node:assert/strict";
import test from "node:test";
import { once } from "node:events";
import { Client } from "pg";
import { configureTestEnvironment } from "./auth-context";
import { withWorkflowFixture } from "./workflow-fixture";
import {
  JOB_CHANGE_CHANNEL,
  publishJobChange,
} from "../../src/features/jobs/server/change-contract";
import { updateTrackNote } from "../../src/features/jobs/server/track-note-service";
import { createTrack } from "../../src/features/jobs/server/track-service";
import { getJobReview } from "../../src/features/qc-matrix/server/job-read-service";
import { updateJobCell } from "../../src/features/qc-matrix/server/job-write-service";
import {
  completeTrack,
  sendCompletedTracks,
  setJobBatchSettings,
} from "../../src/features/submissions/server/track-workflow";

const databaseUrl = configureTestEnvironment();
const barrier = "framerelay_test_job_barrier";

test(
  "committed Job writes signal once and reads, retries, and rollbacks stay silent",
  { timeout: 20000 },
  async () => {
    await withWorkflowFixture(async (f) => {
      const listener = new Client({ connectionString: databaseUrl });
      const signals: string[] = [];
      await listener.connect();
      listener.on("notification", ({ channel, payload }) => {
        if (channel === JOB_CHANGE_CHANNEL && payload) signals.push(payload);
        if (channel === barrier) listener.emit("caught-up");
      });
      const { owner, qc, job, track } = f;
      const check = async (
        operation: () => Promise<unknown>,
        expected = [`all:${job.id}`],
      ) => {
        await operation();
        const delivered = once(listener, "caught-up", {
          signal: AbortSignal.timeout(3000),
        });
        await f.db.$client.query("select pg_notify($1, '')", [barrier]);
        await delivered;
        assert.deepEqual(signals.splice(0), expected);
      };
      try {
        await listener.query(`LISTEN ${JOB_CHANGE_CHANNEL}`);
        await listener.query(`LISTEN ${barrier}`);
        await check(() =>
          setJobBatchSettings(owner.headers, job.id, {
            qcBatchSize: 2,
            revision: 1,
          }),
        );
        await check(
          () =>
            completeTrack(owner.headers, job.id, track.id, {
              revision: track.revision,
              state: "done",
              ranges: [{ start: 20, end: 20 }],
            }),
          [`annotator:${job.id}`],
        );
        const submitted = {
          idempotencyKey: crypto.randomUUID(),
        };
        await check(() =>
          sendCompletedTracks(owner.headers, job.id, submitted),
        );
        await check(
          () => sendCompletedTracks(owner.headers, job.id, submitted),
          [],
        );
        const cell = { trackId: track.id, frame: 20 };
        const review = {
          ...cell,
          action: "review",
          revision: 0,
          errorCodes: ["K"],
        };
        await check(() => updateJobCell(qc.headers, job.id, review));
        await check(() => updateJobCell(qc.headers, job.id, review), []);
        await check(() =>
          updateJobCell(owner.headers, job.id, {
            ...cell,
            action: "fix",
            revision: 1,
          }),
        );
        await check(() =>
          updateJobCell(qc.headers, job.id, {
            ...cell,
            action: "verify",
            revision: 2,
          }),
        );
        await check(() =>
          createTrack(owner.headers, job.id, {
            trackKey: "8",
            ranges: [{ start: 20, end: 30 }],
          }),
        );
        await check(() =>
          updateTrackNote(owner.headers, job.id, track.id, {
            role: "annotator",
            content: "Test note",
            revision: 0,
          }),
        );
        await check(
          () =>
            getJobReview(qc.headers, job.id, { startFrame: 0, endFrame: 99 }),
          [],
        );
        await check(
          () =>
            assert.rejects(
              f.db.transaction(async (tx) => {
                await publishJobChange(tx, job.id);
                throw new Error("Rollback test");
              }),
              /Rollback test/,
            ),
          [],
        );
      } finally {
        await listener.end();
      }
    });
  },
);
