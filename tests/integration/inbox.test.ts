import assert from "node:assert/strict";
import test from "node:test";
import { eq } from "drizzle-orm";
import { memberships } from "../../src/features/groups/assignment-schema";
import { readNotificationsAfter } from "../../src/features/notifications/server/replay-contract";
import { configureTestEnvironment } from "./auth-context";
import { withWorkflowFixture, type WorkflowFixture } from "./workflow-fixture";
import { createSubmission } from "../../src/features/submissions/server/service";
import {
  getSubmission,
  listInbox,
  listJobSubmissions,
} from "../../src/features/submissions/server/read-service";
import {
  listNotifications,
  markNotificationRead,
} from "../../src/features/notifications/server/service";
import { addMember } from "../../src/features/groups/server/membership-service";

configureTestEnvironment();

async function verifyRecipient(f: WorkflowFixture) {
  const notifications = await listNotifications(f.qc.headers, { limit: 1 });
  assert.equal(notifications.items.length, 1);
  assert.equal(notifications.unreadCount, 3);
  assert.ok(notifications.next);
  const older = await listNotifications(f.qc.headers, {
    limit: 1,
    before: notifications.next,
  });
  assert.equal(older.unreadCount, 3);
  assert.ok(older.items[0].cursor < notifications.items[0].cursor);
  assert.deepEqual((await listNotifications(f.owner.headers, {})).items, []);
  const id = notifications.items[0].id;
  await assert.rejects(markNotificationRead(f.owner.headers, id), {
    status: 404,
  });
  const read = await markNotificationRead(f.qc.headers, id);
  const retry = await markNotificationRead(f.qc.headers, id);
  assert.ok(read.readAt);
  assert.equal(read.readAt, retry.readAt);
  assert.equal((await listNotifications(f.qc.headers, {})).unreadCount, 2);
  assert.equal((await listNotifications(f.owner.headers, {})).unreadCount, 0);
  const outsider = await f.newUser();
  await addMember(f.owner.headers, f.group.id, {
    email: outsider.email,
    annotator: false,
    qc: true,
  });
  assert.deepEqual((await listInbox(outsider.headers, {})).items, []);
  assert.deepEqual((await listNotifications(outsider.headers, {})).items, []);
  await assert.rejects(
    getSubmission(
      outsider.headers,
      notifications.items[0].payload.submissionId,
    ),
    { status: 404 },
  );
  const replay = await readNotificationsAfter(f.qc.headers, {
    after: 0,
    limit: 1,
  });
  assert.equal(replay.events.length, 1);
  assert.equal(replay.events[0].version, 1);
  assert.equal(replay.hasMore, true);
  const rest = await readNotificationsAfter(f.qc.headers, {
    after: replay.cursor,
  });
  assert.equal(rest.events.length, 2);
  assert.equal(rest.cursor, 3);
  assert.deepEqual(
    (await readNotificationsAfter(f.owner.headers, { after: 0 })).events,
    [],
  );
  await assert.rejects(readNotificationsAfter(f.qc.headers, { after: 4 }), {
    status: 409,
  });
  await f.db
    .update(memberships)
    .set({ qc: false })
    .where(eq(memberships.userId, f.qc.id));
  assert.deepEqual((await listInbox(f.qc.headers, {})).items, []);
  assert.deepEqual((await listNotifications(f.qc.headers, {})).items, []);
  assert.equal((await listNotifications(f.qc.headers, {})).unreadCount, 0);
  assert.deepEqual(
    (await readNotificationsAfter(f.qc.headers, { after: 0 })).events,
    [],
  );
  await assert.rejects(markNotificationRead(f.qc.headers, id), { status: 404 });
  await f.db
    .update(memberships)
    .set({ qc: true })
    .where(eq(memberships.userId, f.qc.id));
}

test("Inbox, exact scope and cursors respect recipients and current membership", async () => {
  await withWorkflowFixture(async (f) => {
    const ids: string[] = [];
    for (const [start, end] of [
      [20, 25],
      [30, 35],
      [40, 45],
    ]) {
      const row = await createSubmission(f.owner.headers, f.job.id, {
        idempotencyKey: crypto.randomUUID(),
        items: [{ trackId: f.track.id, ranges: [{ start, end }] }],
      });
      ids.push(row.id);
    }
    await f.db.$client.query(
      "UPDATE submissions SET created_at = '2026-11-09T00:00:00.123456Z' WHERE job_id=$1",
      [f.job.id],
    );
    const collected: string[] = [];
    let after: string | undefined;
    do {
      const page = await listInbox(f.qc.headers, { limit: 1, after });
      collected.push(...page.items.map((row) => row.id));
      after = page.next ?? undefined;
    } while (after);
    assert.deepEqual(collected.sort(), ids.sort());
    assert.equal(
      (await listInbox(f.owner.headers, { mode: "sent" })).items.length,
      3,
    );
    assert.equal(
      (await listInbox(f.owner.headers, { mode: "inbox" })).items.length,
      0,
    );
    assert.equal(
      (await listJobSubmissions(f.qc.headers, f.job.id, {})).items.length,
      3,
    );
    const detail = await getSubmission(f.qc.headers, ids[0]);
    assert.equal(detail.items[0].trackId, f.track.id);
    assert.equal(detail.items[0].trackLabel, "5");
    assert.equal("requestHash" in detail.submission, false);
    await assert.rejects(
      listInbox(f.qc.headers, { after: crypto.randomUUID() }),
      { status: 400 },
    );
    await verifyRecipient(f);
  });
});
