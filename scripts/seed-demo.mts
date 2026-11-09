import "dotenv/config";
import { createHash } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { createAuth } from "../src/features/auth/server/create-auth";
import { user } from "../src/features/auth/server/schema";
import {
  groups,
  memberships,
  groupErrorCodes,
} from "../src/features/groups/server/schema";
import { DEFAULT_ERROR_CODES } from "../src/features/groups/default-error-codes";
import { reserveAssignments } from "../src/features/groups/server/assignment-contract";
import {
  jobs,
  tasks,
  tracks,
  trackRanges,
} from "../src/features/jobs/server/schema";
import {
  normalizeItems,
  submissionInputSchema,
} from "../src/features/submissions/schemas";
import {
  submissions,
  submissionRanges,
} from "../src/features/submissions/server/schema";
import {
  validateTrackRanges,
  rejectPendingOverlap,
} from "../src/features/submissions/server/validation";
import { readJobScope } from "../src/features/jobs/server/scope-contract";
import { recordActivity } from "../src/features/activity/server/write-contract";
import { recordNotification } from "../src/features/notifications/server/write-contract";
import { notifications } from "../src/features/notifications/server/schema";
import { getDatabase } from "../src/shared/server/db";
import { getServerEnv } from "../src/shared/server/env";
import type { DatabaseTransaction } from "../src/shared/server/db/types";

const GROUP_NAME = "Demo · Annotation & QC";
const database = getDatabase();
type DemoJob = typeof jobs.$inferSelect;

async function demoAccount(role: "annotator" | "qc") {
  const email = `framerelay-demo-${role}@example.test`;
  const [existing] = await database
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, email));
  if (existing) return existing.id;
  const auth = createAuth(database, getServerEnv());
  const result = await auth.api.signUpEmail({
    body: {
      name: role === "qc" ? "Mai Anh · QC demo" : "Minh Tuấn · Annotator demo",
      email,
      password: crypto.randomUUID(),
    },
  });
  return result.user.id;
}

async function createDemoGroup(
  tx: DatabaseTransaction,
  ownerId: string,
  annotatorId: string,
  qcId: string,
) {
  const [group] = await tx
    .insert(groups)
    .values({ name: GROUP_NAME, ownerId })
    .returning();
  await tx.insert(memberships).values([
    { groupId: group.id, userId: ownerId, annotator: true, qc: true },
    { groupId: group.id, userId: annotatorId, annotator: true, qc: false },
    { groupId: group.id, userId: qcId, annotator: false, qc: true },
  ]);
  await tx
    .insert(groupErrorCodes)
    .values(
      DEFAULT_ERROR_CODES.map((entry) => ({ ...entry, groupId: group.id })),
    );
  return group;
}

async function createDemoJob(
  tx: DatabaseTransaction,
  groupId: string,
  ownerId: string,
  annotatorId: string,
  qcId: string,
  name: string,
) {
  const assignment = await reserveAssignments(
    tx,
    groupId,
    ownerId,
    annotatorId,
    qcId,
  );
  let [task] = await tx
    .select({ id: tasks.id })
    .from(tasks)
    .where(eq(tasks.groupId, groupId));
  if (!task)
    [task] = await tx
      .insert(tasks)
      .values({ groupId, name: "Task minh họa" })
      .returning({ id: tasks.id });
  const [job] = await tx
    .insert(jobs)
    .values({
      groupId,
      taskId: task.id,
      name,
      frameStart: 0,
      frameEnd: 999,
      ...assignment,
    })
    .returning();
  const rows = await tx
    .insert(tracks)
    .values([
      { jobId: job.id, trackKey: "5", className: "Ô tô" },
      { jobId: job.id, trackKey: "7", className: "Người đi bộ" },
      { jobId: job.id, trackKey: "12", className: "Xe máy" },
      { jobId: job.id, trackKey: "18", className: "Xe tải" },
    ])
    .returning();
  await tx.insert(trackRanges).values(
    rows.flatMap((track, index) => [
      {
        trackId: track.id,
        frameStart: 20 + index * 10,
        frameEnd: 120 + index * 10,
      },
      {
        trackId: track.id,
        frameStart: 200 + index * 10,
        frameEnd: 260 + index * 10,
      },
    ]),
  );
  return { job, tracks: rows };
}

async function sendDemo(
  tx: DatabaseTransaction,
  job: DemoJob,
  annotatorId: string,
  qcId: string,
  trackIds: string[],
  start: number,
  end: number,
  read = false,
) {
  const input = submissionInputSchema.parse({
    idempotencyKey: crypto.randomUUID(),
    items: trackIds.map((trackId) => ({ trackId, ranges: [{ start, end }] })),
  });
  const items = normalizeItems(input.items);
  const scope = await readJobScope(tx, annotatorId, job.id, trackIds);
  if (!scope.isAnnotator) throw new Error("Demo assignment mismatch");
  validateTrackRanges(scope, items);
  await rejectPendingOverlap(tx, job.id, items);
  const [submission] = await tx
    .insert(submissions)
    .values({
      jobId: job.id,
      groupId: job.groupId,
      annotatorId,
      qcId,
      idempotencyKey: input.idempotencyKey,
      requestHash: createHash("sha256")
        .update(JSON.stringify(items))
        .digest("hex"),
    })
    .returning();
  await tx.insert(submissionRanges).values(
    items.flatMap((item) =>
      item.ranges.map((range) => ({
        jobId: job.id,
        submissionId: submission.id,
        trackId: item.trackId,
        frameStart: range.start,
        frameEnd: range.end,
      })),
    ),
  );
  await recordActivity(tx, {
    groupId: job.groupId,
    jobId: job.id,
    actorId: annotatorId,
    subjectId: submission.id,
    action: "submission.sent",
    before: null,
    after: { trackCount: items.length, status: "pending" },
  });
  const notification = await recordNotification(tx, {
    recipientId: qcId,
    groupId: job.groupId,
    jobId: job.id,
    kind: "submission.ready",
    payload: { version: 1, submissionId: submission.id },
  });
  if (read)
    await tx
      .update(notifications)
      .set({ readAt: new Date() })
      .where(eq(notifications.id, notification.id));
}

async function populate(
  tx: DatabaseTransaction,
  ownerId: string,
  annotatorId: string,
  qcId: string,
) {
  const group = await createDemoGroup(tx, ownerId, annotatorId, qcId);
  const outgoing = await createDemoJob(
    tx,
    group.id,
    ownerId,
    ownerId,
    qcId,
    "Demo · Ngã tư buổi sáng · Bạn là Annotator",
  );
  const incoming = await createDemoJob(
    tx,
    group.id,
    ownerId,
    annotatorId,
    ownerId,
    "Demo · Tuyến đường nội đô · Bạn là QC",
  );
  await createDemoJob(
    tx,
    group.id,
    ownerId,
    ownerId,
    qcId,
    "Demo · Bãi đỗ xe · Chưa gửi QC",
  );
  await sendDemo(
    tx,
    outgoing.job,
    ownerId,
    qcId,
    [outgoing.tracks[0].id],
    20,
    60,
  );
  await sendDemo(
    tx,
    outgoing.job,
    ownerId,
    qcId,
    [outgoing.tracks[1].id, outgoing.tracks[2].id],
    50,
    90,
  );
  await sendDemo(
    tx,
    incoming.job,
    annotatorId,
    ownerId,
    [incoming.tracks[0].id],
    20,
    40,
  );
  await sendDemo(
    tx,
    incoming.job,
    annotatorId,
    ownerId,
    [incoming.tracks[1].id, incoming.tracks[2].id],
    50,
    80,
  );
  await sendDemo(
    tx,
    incoming.job,
    annotatorId,
    ownerId,
    [incoming.tracks[3].id],
    200 + 30,
    250,
    true,
  );
  return group.id;
}

async function seed() {
  const email = z.email().parse(process.argv[2]);
  const hostname = new URL(getServerEnv().DATABASE_URL).hostname;
  if (!["localhost", "127.0.0.1", "[::1]", "db"].includes(hostname))
    throw new Error("Demo seed requires a local database");
  const [owner] = await database
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, email));
  if (!owner) throw new Error("Demo owner account must already exist");
  const annotatorId = await demoAccount("annotator");
  const qcId = await demoAccount("qc");
  const groupId = await database.transaction(async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${`demo-v1:${owner.id}`}, 0))`,
    );
    const [existing] = await tx
      .select({ id: groups.id })
      .from(groups)
      .where(and(eq(groups.ownerId, owner.id), eq(groups.name, GROUP_NAME)));
    return existing?.id ?? populate(tx, owner.id, annotatorId, qcId);
  });
  console.log(JSON.stringify({ groupId, name: GROUP_NAME }));
}

try {
  await seed();
} catch {
  console.error(
    "Demo seed failed; check local database, existing owner email and migrations.",
  );
  process.exitCode = 1;
} finally {
  await database.$client.end();
}
