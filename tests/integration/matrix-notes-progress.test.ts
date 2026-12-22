import assert from "node:assert/strict";
import test from "node:test";
import { and, eq, sql } from "drizzle-orm";
import { configureTestEnvironment } from "./auth-context";
import { withWorkflowFixture } from "./workflow-fixture";
import { updateTrackNote } from "../../src/features/jobs/server/track-note-service";
import { getJobReview } from "../../src/features/qc-matrix/server/job-read-service";
import {
  completeTrack,
  sendCompletedTracks,
  setJobBatchSettings,
} from "../../src/features/submissions/server/track-workflow";
import {
  jobs,
  trackNotes,
  tracks,
  trackRanges,
} from "../../src/features/jobs/server/schema";
import { activityEntries } from "../../src/features/activity/server/schema";

configureTestEnvironment();

test("ID notes enforce independent role revisions and atomic logs; progress covers all pages and full presence", async () => {
  await withWorkflowFixture(async (f) => {
    const view = (afterTrackId?: string) =>
      getJobReview(f.owner.headers, f.job.id, {
        startFrame: 0,
        endFrame: 99,
        afterTrackId,
      });
    const note = (content: string, revision = 0) => ({
      role: "annotator",
      content,
      revision,
    });
    assert.deepEqual(
      await updateTrackNote(
        f.owner.headers,
        f.job.id,
        f.track.id,
        note("Frame 20 cần lưu ý\nDòng thứ hai"),
      ),
      { ok: true, revision: 1 },
    );
    await updateTrackNote(f.qc.headers, f.job.id, f.track.id, {
      role: "qc",
      content: "QC ghi chú riêng",
      revision: 0,
    });
    assert.equal((await view()).notes.length, 2);
    assert.equal((await view()).tracks[0].revision, 1);
    assert.deepEqual(
      await updateTrackNote(
        f.owner.headers,
        f.job.id,
        f.track.id,
        note("Frame 20 cần lưu ý\nDòng thứ hai"),
      ),
      { ok: true, revision: 1 },
    );
    assert.equal(
      (
        await f.db
          .select()
          .from(activityEntries)
          .where(
            and(
              eq(activityEntries.jobId, f.job.id),
              eq(activityEntries.action, "track.note.updated"),
            ),
          )
      ).length,
      2,
    );
    await assert.rejects(
      updateTrackNote(f.owner.headers, f.job.id, f.track.id, {
        role: "qc",
        content: "overwrite",
        revision: 1,
      }),
      { status: 403 },
    );
    await assert.rejects(
      updateTrackNote(f.qc.headers, f.job.id, f.track.id, note("overwrite", 1)),
      { status: 403 },
    );
    await assert.rejects(
      updateTrackNote(
        f.owner.headers,
        f.job.id,
        crypto.randomUUID(),
        note("wrong ID"),
      ),
      { status: 404 },
    );
    const outsider = await f.newUser();
    await assert.rejects(
      updateTrackNote(
        outsider.headers,
        f.job.id,
        f.track.id,
        note("forbidden"),
      ),
      { status: 404 },
    );
    await assert.rejects(
      getJobReview(outsider.headers, f.job.id, { startFrame: 0, endFrame: 1 }),
      { status: 404 },
    );
    await assert.rejects(
      updateTrackNote(
        f.owner.headers,
        f.job.id,
        f.track.id,
        note("x".repeat(1001), 1),
      ),
    );
    const concurrent = await Promise.allSettled([
      updateTrackNote(f.owner.headers, f.job.id, f.track.id, note("Tab A", 1)),
      updateTrackNote(f.owner.headers, f.job.id, f.track.id, note("Tab B", 1)),
    ]);
    assert.equal(
      concurrent.filter((item) => item.status === "fulfilled").length,
      1,
    );
    assert.equal(
      concurrent.filter(
        (item) => item.status === "rejected" && item.reason.status === 409,
      ).length,
      1,
    );
    await updateTrackNote(f.owner.headers, f.job.id, f.track.id, note("", 2));
    assert.equal(
      (await view()).notes.find((item) => item.role === "annotator")?.revision,
      3,
    );
    await f.db.execute(
      sql`CREATE FUNCTION m44_reject_note() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW.action = 'track.note.updated' THEN RAISE EXCEPTION 'simulated log failure'; END IF; RETURN NEW; END $$`,
    );
    try {
      await f.db.execute(
        sql`CREATE TRIGGER m44_reject_note BEFORE INSERT ON activity_entries FOR EACH ROW EXECUTE FUNCTION m44_reject_note()`,
      );
      await assert.rejects(
        updateTrackNote(
          f.owner.headers,
          f.job.id,
          f.track.id,
          note("must rollback", 3),
        ),
      );
      assert.equal(
        (
          await f.db
            .select()
            .from(trackNotes)
            .where(
              and(
                eq(trackNotes.trackId, f.track.id),
                eq(trackNotes.role, "annotator"),
              ),
            )
        )[0].content,
        "",
      );
    } finally {
      await f.db.execute(
        sql`DROP TRIGGER IF EXISTS m44_reject_note ON activity_entries`,
      );
      await f.db.execute(sql`DROP FUNCTION m44_reject_note()`);
    }
    await f.db
      .update(jobs)
      .set({ objectCount: 120 })
      .where(eq(jobs.id, f.job.id));
    const first = await view();
    assert.deepEqual(first.annotationSummary, { completed: 0, total: 120 });
    await setJobBatchSettings(f.owner.headers, f.job.id, {
      revision: 1,
      qcBatchSize: 50,
    });
    await completeTrack(f.owner.headers, f.job.id, f.track.id, {
      revision: 1,
      ranges: [{ start: 20, end: 30 }],
    });
    assert.equal((await view()).annotationSummary.completed, 0);
    await sendCompletedTracks(f.owner.headers, f.job.id, {
      idempotencyKey: crypto.randomUUID(),
    });
    const current = (await view()).tracks.find(
      (item) => item.id === f.track.id,
    )!;
    await completeTrack(f.owner.headers, f.job.id, f.track.id, {
      revision: current.revision,
    });
    assert.deepEqual((await view()).annotationSummary, {
      completed: 1,
      total: 120,
    });
    const second = await view(first.next!);
    const third = await view(second.next!);
    assert.equal(third.tracks[0].trackKey, "101");
    await completeTrack(f.owner.headers, f.job.id, third.tracks[0].id, {
      revision: 1,
    });
    await updateTrackNote(f.qc.headers, f.job.id, third.tracks[0].id, {
      role: "qc",
      content: "Ghi chú trang 3",
      revision: 0,
    });
    assert.deepEqual((await view()).annotationSummary, {
      completed: 2,
      total: 120,
    });
    assert.equal(
      (await view(second.next!)).notes[0].content,
      "Ghi chú trang 3",
    );
    const large = await f.db
      .insert(tracks)
      .values({
        jobId: f.job.id,
        trackKey: "legacy",
        readyRanges: [{ start: 0, end: 2147483647 }],
      })
      .returning();
    await f.db
      .insert(trackRanges)
      .values({ trackId: large[0].id, frameStart: 0, frameEnd: 2147483647 });
    assert.deepEqual((await view()).annotationSummary, {
      completed: 3,
      total: 121,
    });
    await completeTrack(f.owner.headers, f.job.id, third.tracks[0].id, {
      revision: 2,
      ranges: [{ start: 0, end: 0 }],
      state: "draft",
    });
    assert.equal((await view()).annotationSummary.completed, 2);
  });
});
