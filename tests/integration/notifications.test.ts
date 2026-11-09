import assert from "node:assert/strict";
import test from "node:test";
import { eq } from "drizzle-orm";
import { configureTestEnvironment } from "./auth-context";
import { withWorkflowFixture, type WorkflowFixture } from "./workflow-fixture";
import {
  recordNotification,
  NOTIFICATION_CHANNEL,
} from "../../src/features/notifications/server/write-contract";
import {
  notifications,
  notificationStreams,
} from "../../src/features/notifications/server/schema";
import { recordActivity } from "../../src/features/activity/server/write-contract";
import { activityEntries } from "../../src/features/activity/server/schema";

configureTestEnvironment();

async function verifyRollback(f: WorkflowFixture) {
  const activityBefore = await f.db
    .select()
    .from(activityEntries)
    .where(eq(activityEntries.jobId, f.job.id));
  const input = {
    recipientId: f.qc.id,
    groupId: f.group.id,
    jobId: f.job.id,
    kind: "submission.ready",
    payload: { version: 1, submissionId: crypto.randomUUID() },
  };
  await assert.rejects(
    f.db.transaction(async (tx) => {
      await recordActivity(tx, {
        groupId: f.group.id,
        jobId: f.job.id,
        actorId: f.owner.id,
        subjectId: input.payload.submissionId,
        action: "submission.sent",
        before: null,
        after: { ranges: [20, 40] },
      });
      await recordNotification(tx, input);
      throw new Error("Simulated workflow failure");
    }),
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
        .from(notificationStreams)
        .where(eq(notificationStreams.recipientId, f.qc.id))
    ).length,
    0,
  );
  await assert.rejects(
    f.db.transaction((tx) =>
      recordNotification(tx, { ...input, payload: { version: 2 } }),
    ),
    { name: "ZodError" },
  );
  return input;
}

test("notification/activity rollback, cursor lock until commit and ID-only NOTIFY", async () => {
  await withWorkflowFixture(async (f) => {
    const client = await f.db.$client.connect();
    const signals: string[] = [];
    const onNotification = (event: { payload?: string }) => {
      if (event.payload) signals.push(event.payload);
    };
    client.on("notification", onNotification);
    try {
      await client.query(`LISTEN ${NOTIFICATION_CHANNEL}`);
      const input = await verifyRollback(f);
      await f.db.insert(notificationStreams).values({ recipientId: f.qc.id });
      const first = await f.db.transaction(async (tx) => {
        const row = await recordNotification(tx, input);
        assert.equal(row.cursor, 1);
        assert.equal(
          (
            await f.db
              .select()
              .from(notifications)
              .where(eq(notifications.jobId, f.job.id))
          ).length,
          0,
        );
        await assert.rejects(
          client.query(
            "SELECT cursor FROM notification_streams WHERE recipient_id=$1 FOR UPDATE NOWAIT",
            [f.qc.id],
          ),
          { code: "55P03" },
        );
        return row;
      });
      const second = await f.db.transaction((tx) =>
        recordNotification(tx, {
          ...input,
          payload: { ...input.payload, submissionId: crypto.randomUUID() },
        }),
      );
      assert.equal(second.cursor, 2);
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(
          () => reject(new Error("Notification signal timeout")),
          2000,
        );
        const check = () => {
          if (signals.length >= 2) {
            clearTimeout(timeout);
            client.off("notification", check);
            resolve();
          }
        };
        client.on("notification", check);
        check();
      });
      assert.deepEqual(signals.sort(), [first.id, second.id].sort());
    } finally {
      await client.query(`UNLISTEN ${NOTIFICATION_CHANNEL}`);
      client.off("notification", onNotification);
      client.release();
    }
  });
});
