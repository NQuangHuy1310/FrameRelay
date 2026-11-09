import assert from "node:assert/strict";
import test from "node:test";
import { eq } from "drizzle-orm";
import { configureTestEnvironment } from "./auth-context";
import { withWorkflowFixture, type WorkflowFixture } from "./workflow-fixture";
import { createSubmission } from "../../src/features/submissions/server/service";
import { createTrack } from "../../src/features/jobs/server/track-service";
import { addMember } from "../../src/features/groups/server/membership-service";
import { memberships } from "../../src/features/groups/server/schema";
import { submissions } from "../../src/features/submissions/server/schema";
import {
  qcCells,
  qcCellErrors,
} from "../../src/features/qc-matrix/server/schema";
import { getMatrixRegion } from "../../src/features/qc-matrix/server/read-service";

configureTestEnvironment();
const query = { startFrame: 20, endFrame: 30, trackLimit: 50 };

async function send(f: WorkflowFixture, trackId = f.track.id) {
  return createSubmission(f.owner.headers, f.job.id, {
    idempotencyKey: crypto.randomUUID(),
    items: [{ trackId, ranges: [{ start: 20, end: 30 }] }],
  });
}

async function verifyConstraints(f: WorkflowFixture, submissionId: string) {
  const cell = {
    groupId: f.group.id,
    jobId: f.job.id,
    submissionId,
    trackId: f.track.id,
    frame: 22,
  };
  const [row] = await f.db.insert(qcCells).values(cell).returning();
  await f.db.insert(qcCellErrors).values([
    { cellId: row.id, groupId: f.group.id, code: "P" },
    { cellId: row.id, groupId: f.group.id, code: "T" },
  ]);
  await assert.rejects(f.db.insert(qcCells).values(cell));
  await assert.rejects(f.db.insert(qcCells).values({ ...cell, frame: -1 }));
  await assert.rejects(
    f.db.insert(qcCells).values({ ...cell, frame: 23, revision: 0 }),
  );
  await assert.rejects(
    f.db
      .insert(qcCellErrors)
      .values({ cellId: row.id, groupId: f.group.id, code: "UNKNOWN" }),
  );
  await assert.rejects(
    f.db
      .insert(qcCellErrors)
      .values({ cellId: row.id, groupId: crypto.randomUUID(), code: "P" }),
  );
  const [clean] = await f.db
    .insert(qcCells)
    .values({ ...cell, frame: 21 })
    .returning();
  assert.ok(clean.id);
  const region = await getMatrixRegion(f.qc.headers, submissionId, query);
  assert.deepEqual(
    region.cells.map((item) => [item.frame, item.result.errorCodes]),
    [
      [21, []],
      [22, ["P", "T"]],
    ],
  );
  assert.equal(
    region.cells.some((item) => item.frame === 20),
    false,
  );
}

async function verifyPermissions(f: WorkflowFixture, submissionId: string) {
  await assert.rejects(getMatrixRegion(new Headers(), submissionId, query), {
    status: 401,
  });
  const other = await f.newUser();
  await assert.rejects(getMatrixRegion(other.headers, submissionId, query));
  await addMember(f.owner.headers, f.group.id, {
    email: other.email,
    annotator: false,
    qc: true,
  });
  await assert.rejects(getMatrixRegion(other.headers, submissionId, query), {
    status: 404,
  });
  await f.db
    .update(memberships)
    .set({ qc: false })
    .where(eq(memberships.userId, f.qc.id));
  await assert.rejects(getMatrixRegion(f.qc.headers, submissionId, query), {
    status: 404,
  });
  await f.db
    .update(memberships)
    .set({ qc: true })
    .where(eq(memberships.userId, f.qc.id));
}

async function verifyPagination(f: WorkflowFixture) {
  const extra = await createTrack(f.owner.headers, f.job.id, {
    trackKey: "7",
    ranges: [
      { start: 20, end: 22 },
      { start: 25, end: 30 },
    ],
  });
  const submission = await createSubmission(f.owner.headers, f.job.id, {
    idempotencyKey: crypto.randomUUID(),
    items: [
      { trackId: f.track.id, ranges: [{ start: 31, end: 40 }] },
      {
        trackId: extra.id,
        ranges: [
          { start: 20, end: 22 },
          { start: 25, end: 30 },
        ],
      },
    ],
  });
  const page = await getMatrixRegion(f.qc.headers, submission.id, {
    startFrame: 20,
    endFrame: 40,
    trackLimit: 1,
  });
  assert.ok(page.nextTrackId);
  const next = await getMatrixRegion(f.qc.headers, submission.id, {
    startFrame: 20,
    endFrame: 40,
    trackLimit: 1,
    afterTrackId: page.nextTrackId,
  });
  assert.equal(next.tracks.length, 1);
  assert.notEqual(next.tracks[0].id, page.tracks[0].id);
  assert.equal(next.nextTrackId, null);
  const clipped = await getMatrixRegion(f.qc.headers, submission.id, {
    ...query,
    startFrame: 21,
    endFrame: 26,
  });
  assert.deepEqual(clipped.tracks[0].ranges, [
    { start: 21, end: 22 },
    { start: 25, end: 26 },
  ]);
  await assert.rejects(
    getMatrixRegion(f.qc.headers, submission.id, {
      ...query,
      afterTrackId: crypto.randomUUID(),
    }),
    { status: 400 },
  );
}

test("Matrix region is sparse, authorized, bounded and isolated by submission", async () => {
  await withWorkflowFixture(async (f) => {
    const submission = await send(f);
    const empty = await getMatrixRegion(f.owner.headers, submission.id, query);
    assert.deepEqual(empty.cells, []);
    assert.deepEqual(empty.tracks[0].ranges, [{ start: 20, end: 30 }]);
    await verifyConstraints(f, submission.id);
    await verifyPermissions(f, submission.id);
    await assert.rejects(
      getMatrixRegion(f.qc.headers, submission.id, { ...query, endFrame: 100 }),
      { status: 400 },
    );
    await assert.rejects(
      getMatrixRegion(f.qc.headers, submission.id, {
        ...query,
        trackLimit: 51,
      }),
    );
    const outside = await getMatrixRegion(f.qc.headers, submission.id, {
      startFrame: 0,
      endFrame: 19,
    });
    assert.deepEqual(outside.tracks, []);
    assert.deepEqual(outside.cells, []);
    await verifyPagination(f);
    await f.db
      .update(submissions)
      .set({ status: "changes_requested" })
      .where(eq(submissions.id, submission.id));
    const retry = await send(f);
    assert.deepEqual(
      (await getMatrixRegion(f.qc.headers, retry.id, query)).cells,
      [],
    );
    assert.equal(
      (await getMatrixRegion(f.qc.headers, submission.id, query)).cells.length,
      2,
    );
    await verifyPayloadLimit(f);
  });
});

async function verifyPayloadLimit(f: WorkflowFixture) {
  const { tracks } = await import("../../src/features/jobs/server/schema");
  const { groupErrorCodes } =
    await import("../../src/features/groups/server/schema");
  const extras = await f.db
    .insert(tracks)
    .values(
      Array.from({ length: 19 }, (_, index) => ({
        jobId: f.job.id,
        trackKey: `payload-${index}`,
      })),
    )
    .returning();
  const { trackRanges } = await import("../../src/features/jobs/server/schema");
  await f.db.insert(trackRanges).values(
    extras.map((track) => ({
      trackId: track.id,
      frameStart: 20,
      frameEnd: 60,
    })),
  );
  const ids = [f.track.id, ...extras.map((track) => track.id)];
  await f.db
    .update(submissions)
    .set({ status: "changes_requested" })
    .where(eq(submissions.jobId, f.job.id));
  const submission = await createSubmission(f.owner.headers, f.job.id, {
    idempotencyKey: crypto.randomUUID(),
    items: ids.map((trackId) => ({
      trackId,
      ranges: [{ start: 20, end: 60 }],
    })),
  });
  const codes = Array.from(
    { length: 32 },
    (_, index) => `${String(index).padStart(2, "0")}${"X".repeat(78)}`,
  );
  await f.db.insert(groupErrorCodes).values(
    codes.map((code) => ({
      groupId: f.group.id,
      code,
      label: "Payload test",
    })),
  );
  const cells = await f.db
    .insert(qcCells)
    .values(
      ids.flatMap((trackId) =>
        Array.from({ length: 41 }, (_, index) => ({
          groupId: f.group.id,
          jobId: f.job.id,
          submissionId: submission.id,
          trackId,
          frame: 20 + index,
          resolution: "open" as const,
        })),
      ),
    )
    .returning();
  for (const cell of cells) {
    await f.db
      .insert(qcCellErrors)
      .values(
        codes.map((code) => ({ cellId: cell.id, groupId: f.group.id, code })),
      );
  }
  await assert.rejects(
    getMatrixRegion(f.qc.headers, submission.id, {
      startFrame: 20,
      endFrame: 60,
    }),
    { status: 413 },
  );
  const small = await getMatrixRegion(f.qc.headers, submission.id, {
    startFrame: 20,
    endFrame: 20,
    trackLimit: 1,
  });
  assert.equal(small.cells.length, 1);
  assert.equal(small.cells[0].result.errorCodes.length, 32);
  const plan = await f.db.$client.query(
    "EXPLAIN (ANALYZE, FORMAT JSON) SELECT * FROM qc_cells WHERE submission_id=$1 AND track_id=$2 AND frame BETWEEN 20 AND 22",
    [submission.id, f.track.id],
  );
  const root = plan.rows[0]["QUERY PLAN"][0].Plan;
  assert.equal(root["Actual Rows"], 3);
  assert.match(JSON.stringify(root), /qc_cells_region_unique/);
}
