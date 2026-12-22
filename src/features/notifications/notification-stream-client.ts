import { z } from "zod";
import { notificationEventSchema, type NotificationEvent } from "./schemas";

const cursorSchema = z.object({
  cursor: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
});
const jobSyncSchema = z.object({ version: z.literal(1) });
const jobChangeSchema = jobSyncSchema.extend({ jobId: z.uuid() });

export type StreamState = "connecting" | "connected" | "offline" | "ended";
type Callbacks = {
  event: (event: NotificationEvent) => void;
  ready: () => void;
  jobChanged: (jobId: string) => void;
  jobSync: () => void;
  state: (state: StreamState) => void;
  ended: () => void;
};

class NotificationStreamClient {
  private source?: EventSource;
  private timer?: ReturnType<typeof setTimeout>;
  private watchdog: ReturnType<typeof setInterval>;
  private cursor?: number;
  private backoff = 1000;
  private stopped = false;
  private touched = Date.now();
  constructor(private callbacks: Callbacks) {
    this.watchdog = setInterval(() => {
      if (Date.now() - this.touched > 45000) this.reconnect();
    }, 10000);
    this.open();
  }
  private reconnect = () => {
    this.source?.close();
    if (this.stopped || this.timer) return;
    this.callbacks.state("offline");
    this.timer = setTimeout(
      () => {
        this.timer = undefined;
        this.open();
      },
      this.backoff + Math.random() * 300,
    );
    this.backoff = Math.min(30000, this.backoff * 2);
  };
  private parse<T>(event: Event, schema: z.ZodType<T>): T {
    return schema.parse(JSON.parse((event as MessageEvent<string>).data));
  }
  private listen(name: string, callback: (event: Event) => void) {
    const active = this.source!;
    active.addEventListener(name, (event) => {
      if (this.stopped || this.source !== active) return;
      this.touched = Date.now();
      try {
        callback(event);
      } catch {
        this.reconnect();
      }
    });
  }
  private connected() {
    this.callbacks.state("connected");
    this.backoff = 1000;
  }
  private open() {
    if (this.stopped) return;
    this.callbacks.state("connecting");
    this.source = new EventSource(
      `/api/notifications/stream${this.cursor === undefined ? "" : `?after=${this.cursor}`}`,
    );
    this.listen("ready", (event) => {
      this.cursor = this.parse(event, cursorSchema).cursor;
      this.callbacks.ready();
      this.connected();
    });
    this.listen("notification", (event) => {
      const value = this.parse(event, notificationEventSchema);
      if (value.cursor > (this.cursor ?? 0)) this.callbacks.event(value);
      this.cursor = Math.max(this.cursor ?? 0, value.cursor);
      this.connected();
    });
    this.listen("cursor", (event) => {
      this.cursor = this.parse(event, cursorSchema).cursor;
      this.connected();
    });
    this.listen("job-changed", (event) => {
      this.callbacks.jobChanged(this.parse(event, jobChangeSchema).jobId);
    });
    this.listen("job-sync", (event) => {
      this.parse(event, jobSyncSchema);
      this.callbacks.jobSync();
    });
    this.listen("heartbeat", () => {});
    this.listen("reset", () => {
      this.cursor = undefined;
      this.callbacks.ready();
      this.reconnect();
    });
    this.listen("session-ended", () => {
      this.dispose();
      this.callbacks.state("ended");
      this.callbacks.ended();
    });
    this.listen("unavailable", this.reconnect);
    const active = this.source;
    active.onerror = () => {
      if (this.source === active) this.reconnect();
    };
    this.touched = Date.now();
  }
  dispose() {
    this.stopped = true;
    this.source?.close();
    clearInterval(this.watchdog);
    if (this.timer) clearTimeout(this.timer);
  }
}

export function connectNotificationStream(callbacks: Callbacks) {
  const client = new NotificationStreamClient(callbacks);
  return () => client.dispose();
}
