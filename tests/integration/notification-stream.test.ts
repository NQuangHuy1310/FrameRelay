import assert from "node:assert/strict";
import test from "node:test";
import { eq } from "drizzle-orm";
import { configureTestEnvironment } from "./auth-context";
import { withWorkflowFixture } from "./workflow-fixture";
import { openNotificationStream } from "../../src/features/notifications/server/stream";
import { createSubmission } from "../../src/features/submissions/server/service";
import { memberships } from "../../src/features/groups/assignment-schema";
import { setTimeout as delay } from "node:timers/promises";
import { notificationListener } from "../../src/features/notifications/server/listener";
import { recordNotification } from "../../src/features/notifications/server/write-contract";
import { getAuth } from "../../src/features/auth/server/auth";
configureTestEnvironment();

function readEvents(response: Response) {
  const reader = response.body!.getReader();
  let text = "";
  const decoder = new TextDecoder();
  return {
    async next(kind: string): Promise<Record<string, unknown>> {
      const timeout = AbortSignal.timeout(20000);
      while (!timeout.aborted) {
        const boundary = text.indexOf("\n\n");
        if (boundary >= 0) {
          const chunk = text.slice(0, boundary);
          text = text.slice(boundary + 2);
          if (chunk.includes(`event: ${kind}\n`))
            return JSON.parse(chunk.split("data: ")[1]) as Record<
              string,
              unknown
            >;
          continue;
        }
        const value = await Promise.race([
          reader.read(),
          new Promise<never>((_, reject) =>
            timeout.addEventListener(
              "abort",
              () => reject(new Error(`Timed out: ${kind}`)),
              { once: true },
            ),
          ),
        ]);
        if (value.done) throw new Error(`Stream closed before ${kind}`);
        text += decoder.decode(value.value, { stream: true });
      }
      throw new Error("Stream timeout");
    },
    cancel: () => reader.cancel(),
  };
}

test(
  "SSE baseline, durable replay, listener restart, recipient and logout",
  { timeout: 35000 },
  async () => {
    await withWorkflowFixture(async (f) => {
      const responses: ReturnType<typeof readEvents>[] = [];
      const connect = async (headers: Headers, after?: number) => {
        const response = await openNotificationStream(
          new Request(
            `http://localhost:3000/api/notifications/stream${after === undefined ? "" : `?after=${after}`}`,
            { headers },
          ),
        );
        assert.match(
          response.headers.get("content-type")!,
          /text\/event-stream/,
        );
        const events = readEvents(response);
        responses.push(events);
        return events;
      };
      const send = (start: number) =>
        createSubmission(f.owner.headers, f.job.id, {
          idempotencyKey: crypto.randomUUID(),
          items: [{ trackId: f.track.id, ranges: [{ start, end: start }] }],
        });
      try {
        await send(20);
        const live = await connect(f.qc.headers);
        assert.equal((await live.next("ready")).cursor, 1);
        await send(21);
        const event = await live.next("notification");
        assert.equal(event.cursor, 2);
        assert.equal(event.jobId, f.job.id);
        assert.equal(typeof event.createdAt, "string");
        await live.cancel();
        await send(22);
        let replay = await connect(f.qc.headers, 1);
        assert.equal((await replay.next("notification")).cursor, 2);
        assert.equal((await replay.next("notification")).cursor, 3);
        await f.db.$client.query(
          "select pg_terminate_backend(pid) from pg_stat_activity where application_name = 'framerelay-notifications'",
        );
        await replay.next("unavailable");
        await replay.cancel();
        const finalSubmission = await send(23);
        replay = await connect(f.qc.headers, 3);
        assert.equal((await replay.next("notification")).cursor, 4);
        const owner = await connect(f.owner.headers, 0);
        assert.equal((await owner.next("cursor")).cursor, 0);
        await owner.cancel();

        const extra = [];
        for (let i = 0; i < 7; i++) {
          const tab = await connect(f.qc.headers);
          await tab.next("ready");
          extra.push(tab);
        }
        await assert.rejects(connect(f.qc.headers), { status: 429 });
        const listeners = await f.db.$client.query(
          "select count(*)::int n from pg_stat_activity where application_name = 'framerelay-notifications'",
        );
        assert.equal(listeners.rows[0].n, 1);
        for (const tab of extra) await tab.cancel();
        await replay.cancel();
        await f.db.transaction(async (tx) => {
          for (let i = 0; i < 150; i++)
            await recordNotification(tx, {
              recipientId: f.qc.id,
              groupId: f.group.id,
              jobId: f.job.id,
              kind: "submission.ready",
              payload: { version: 1, submissionId: finalSubmission.id },
            });
        });
        const slow = await openNotificationStream(
          new Request(
            "http://localhost:3000/api/notifications/stream?after=0",
            {
              headers: f.qc.headers,
            },
          ),
        );
        const reader = slow.body!.getReader();
        try {
          for (
            let i = 0;
            i < 100 && notificationListener.subscriberCount > 0;
            i++
          )
            await delay(20);
          assert.equal(notificationListener.subscriberCount, 0);
          let bytes = 0;
          while (true) {
            const value = await reader.read();
            if (value.done) break;
            bytes += value.value.byteLength;
          }
          assert.ok(
            bytes <= 18000,
            `Slow-client buffer grew to ${bytes} bytes`,
          );
        } finally {
          await reader.cancel();
        }
        replay = await connect(f.qc.headers, 154);
        await replay.next("cursor");
        await f.db
          .update(memberships)
          .set({ qc: false })
          .where(eq(memberships.userId, f.qc.id));
        const revoked = await connect(f.qc.headers, 0);
        assert.equal((await revoked.next("cursor")).cursor, 154);
        await revoked.cancel();
        await getAuth().api.signOut({ headers: f.qc.headers });
        await assert.rejects(connect(f.qc.headers), { status: 401 });
        await replay.next("session-ended");
      } finally {
        for (const response of responses)
          await response.cancel().catch(() => {});
      }
    });
  },
);
