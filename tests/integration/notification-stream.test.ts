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
import { publishJobChange } from "../../src/features/jobs/server/change-contract";
import { recordNotification } from "../../src/features/notifications/server/write-contract";
import { getAuth } from "../../src/features/auth/server/auth";
configureTestEnvironment();

function readEvents(response: Response) {
  const reader = response.body!.getReader();
  let text = "";
  const decoder = new TextDecoder();
  const received = new Map<string, Record<string, unknown>[]>();
  return {
    async next(
      kind: string,
      timeoutMs = 20000,
    ): Promise<Record<string, unknown>> {
      const buffered = received.get(kind)?.shift();
      if (buffered) return buffered;
      const timeout = AbortSignal.timeout(timeoutMs);
      while (!timeout.aborted) {
        const boundary = text.indexOf("\n\n");
        if (boundary >= 0) {
          const chunk = text.slice(0, boundary);
          text = text.slice(boundary + 2);
          const event = chunk.match(/^event: (.+)$/m)?.[1];
          if (!event) continue;
          const data = JSON.parse(chunk.split("data: ")[1]) as Record<
            string,
            unknown
          >;
          if (event === kind) return data;
          const buffered = received.get(event) ?? [];
          buffered.push(data);
          received.set(event, buffered);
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
        const ownerLive = await connect(f.owner.headers);
        const outside = await connect((await f.newUser()).headers);
        await Promise.all(
          [live, ownerLive, outside].map((tab) => tab.next("job-sync")),
        );
        await send(21);
        const liveEvent = await live.next("notification");
        for (const tab of [live, ownerLive]) {
          assert.deepEqual(await tab.next("job-changed"), {
            version: 1,
            jobId: f.job.id,
          });
        }
        await assert.rejects(outside.next("job-changed", 400), /Timed out/);
        await outside.cancel();
        // Unsent progress reaches only the Annotator; coalescing keeps the wider audience.
        await f.db.transaction((tx) =>
          publishJobChange(tx, f.job.id, "annotator"),
        );
        await ownerLive.next("job-changed");
        await delay(200);
        await f.db.transaction(async (tx) => {
          await publishJobChange(tx, f.job.id, "all");
          await publishJobChange(tx, f.job.id, "annotator");
        });
        await live.next("job-changed");
        await assert.rejects(live.next("job-changed", 400), /Timed out/);
        await ownerLive.cancel();
        assert.equal(liveEvent.cursor, 2);
        assert.equal(liveEvent.jobId, f.job.id);
        assert.equal(typeof liveEvent.createdAt, "string");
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
        await replay.next("job-sync");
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
        const { updateTrackNote } =
          await import("../../src/features/jobs/server/track-note-service");
        await updateTrackNote(f.owner.headers, f.job.id, f.track.id, {
          content: "Role checked after subscribing",
          revision: 0,
          role: "annotator",
        });
        await assert.rejects(revoked.next("job-changed", 400), /Timed out/);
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
