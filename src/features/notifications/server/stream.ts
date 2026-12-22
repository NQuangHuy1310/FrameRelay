import "server-only";
import { z } from "zod";
import { requireSession } from "@/features/auth/server/session";
import { RequestError } from "@/shared/server/errors";
import { notificationListener } from "./listener";
import {
  readNotificationsAfter,
  readNotificationWatermark,
} from "./replay-contract";

const cursorSchema = z.coerce
  .number()
  .int()
  .min(0)
  .max(Number.MAX_SAFE_INTEGER);
const encoder = new TextEncoder();

class NotificationStreamSession {
  private closed = false;
  private draining = false;
  private dirty = true;
  private unsubscribe = () => {};
  private heartbeat?: ReturnType<typeof setInterval>;
  constructor(
    private request: Request,
    private userId: string,
    private cursor: number | undefined,
    private controller: ReadableStreamDefaultController<Uint8Array>,
  ) {}

  start() {
    this.unsubscribe = notificationListener.subscribe({
      userId: this.userId,
      wake: this.wake,
      jobChanged: (jobId) => this.send("job-changed", { version: 1, jobId }),
      jobSync: this.jobSync,
      unavailable: () => {
        this.send("unavailable", {});
        this.close();
      },
    });
    this.request.signal.addEventListener("abort", this.abort, { once: true });
    if (this.request.signal.aborted) {
      this.close();
      return;
    }
    if (notificationListener.isReady) this.jobSync();
    if (this.closed) return;
    this.heartbeat = setInterval(() => {
      this.send("heartbeat", {});
      this.wake();
    }, 15000);
    this.heartbeat.unref();
    this.wake();
  }
  private jobSync = () => this.send("job-sync", { version: 1 });
  private abort = () => this.close();
  private wake = () => {
    this.dirty = true;
    void this.drain();
  };

  private async drain() {
    if (this.draining || this.closed) return;
    this.draining = true;
    try {
      while (this.dirty && !this.closed) {
        this.dirty = false;
        if (this.cursor === undefined) {
          // A committed baseline prevents historical events from becoming cold-start popups.
          this.cursor = await readNotificationWatermark(this.request.headers);
          this.send("ready", { cursor: this.cursor }, this.cursor);
        } else {
          const page = await readNotificationsAfter(this.request.headers, {
            after: this.cursor,
          });
          if (this.closed) break;
          for (const event of page.events)
            this.send("notification", event, event.cursor);
          this.cursor = page.cursor;
          this.send("cursor", { cursor: this.cursor }, this.cursor);
          this.dirty ||= page.hasMore;
        }
      }
    } catch (error) {
      this.send(
        error instanceof RequestError && error.status === 409
          ? "reset"
          : error instanceof RequestError && error.status === 401
            ? "session-ended"
            : "unavailable",
        {},
      );
      this.close();
    } finally {
      this.draining = false;
    }
  }

  private send(event: string, data: unknown, id?: number) {
    if (this.closed) return;
    if ((this.controller.desiredSize ?? 0) <= 0) {
      this.close();
      return;
    }
    this.controller.enqueue(
      encoder.encode(
        `${id === undefined ? "" : `id: ${id}\n`}event: ${event}\ndata: ${JSON.stringify(data)}\n\n`,
      ),
    );
  }
  close(consumerCancelled = false) {
    if (this.closed) return;
    this.closed = true;
    this.unsubscribe();
    if (this.heartbeat) clearInterval(this.heartbeat);
    this.request.signal.removeEventListener("abort", this.abort);
    if (!consumerCancelled) this.controller.close();
  }
}

export async function openNotificationStream(request: Request) {
  const session = await requireSession(request.headers);
  notificationListener.assertCapacity(session.user.id);
  const value =
    request.headers.get("last-event-id") ??
    new URL(request.url).searchParams.get("after");
  const cursor = value === null ? undefined : cursorSchema.parse(value);
  let connection: NotificationStreamSession;
  const stream = new ReadableStream<Uint8Array>(
    {
      start(controller) {
        connection = new NotificationStreamSession(
          request,
          session.user.id,
          cursor,
          controller,
        );
        connection.start();
      },
      cancel() {
        connection.close(true);
      },
    },
    { highWaterMark: 16384, size: (chunk) => chunk.byteLength },
  );
  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-store, no-transform",
      connection: "keep-alive",
      "x-accel-buffering": "no",
    },
  });
}
