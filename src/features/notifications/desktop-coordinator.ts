import { z } from "zod";
import type { NotificationEvent } from "./schemas";
import {
  browserNotificationsSupported,
  readBrowserPreference,
} from "./browser-preferences";

const presenceSchema = z.object({
  id: z.uuid(),
  jobId: z.string().max(128).nullable(),
  focused: z.boolean(),
  at: z.number(),
});
const seenSchema = z.array(z.object({ id: z.uuid(), at: z.number() })).max(512);
type Presence = z.infer<typeof presenceSchema>;
type Batch = { firstAt: number; events: Map<string, NotificationEvent> };
type Present = (
  events: NotificationEvent[],
  allowed: () => boolean,
) => Promise<void>;

// Every tab retains pending events; a Web Lock chooses one presenter per batch.
// Closing the presenter leaves the other tabs' queues available for takeover.
class DesktopCoordinator {
  private channel: BroadcastChannel;
  private id = crypto.randomUUID();
  private peers = new Map<string, Presence>();
  private pending = new Map<string, Batch>();
  private disposed = false;
  private flushing = false;
  private heartbeat: ReturnType<typeof setInterval>;

  constructor(
    private userId: string,
    private present: Present,
  ) {
    this.channel = new BroadcastChannel(`fr:desktop:${userId}`);
    this.channel.onmessage = ({ data }: MessageEvent<unknown>) => {
      const value = presenceSchema.safeParse(data);
      if (
        value.success &&
        (this.peers.has(value.data.id) || this.peers.size < 128)
      )
        this.peers.set(value.data.id, value.data);
    };
    this.presence();
    this.heartbeat = setInterval(() => {
      for (const [key, peer] of this.peers)
        if (Date.now() - peer.at > 6000) this.peers.delete(key);
      this.presence();
      void this.flush();
    }, 500);
    window.addEventListener("focus", this.presence);
    window.addEventListener("blur", this.presence);
    document.addEventListener("visibilitychange", this.presence);
  }

  private presence = () => {
    if (this.disposed) return;
    const match = location.pathname.match(/\/jobs\/([^/]+)$/);
    const value = {
      id: this.id,
      jobId: match?.[1] ?? null,
      focused: document.visibilityState === "visible" && document.hasFocus(),
      at: Date.now(),
    };
    this.peers.set(this.id, value);
    this.channel.postMessage(value);
  };

  private allowed(jobId: string) {
    const viewing = [...this.peers.values()].some(
      (peer) =>
        Date.now() - peer.at < 6000 && peer.focused && peer.jobId === jobId,
    );
    return (
      !this.disposed &&
      !viewing &&
      readBrowserPreference(this.userId) &&
      Notification.permission === "granted"
    );
  }

  receive(event: NotificationEvent) {
    if (
      this.disposed ||
      event.kind !== "submission.ready" ||
      (!this.pending.has(event.jobId) && this.pending.size >= 100)
    )
      return;
    const batch = this.pending.get(event.jobId) ?? {
      firstAt: Date.now(),
      events: new Map(),
    };
    if (batch.events.size < 100) batch.events.set(event.id, event);
    this.pending.set(event.jobId, batch);
  }

  private async flush() {
    if (this.disposed || this.flushing || !this.pending.size) return;
    this.flushing = true;
    try {
      await navigator.locks.request(
        `fr:desktop:${this.userId}`,
        { ifAvailable: true },
        async (lock) => {
          if (!lock || this.disposed) return;
          for (const [jobId, batch] of this.pending) {
            if (Date.now() - batch.firstAt < 3000) continue;
            const events = this.claimBatch(jobId, batch);
            if (events.length && this.allowed(jobId))
              await this.present(events, () => this.allowed(jobId));
          }
        },
      );
    } catch {
      // Browser policy or storage can disable desktop delivery; the durable feed is unaffected.
    } finally {
      this.flushing = false;
    }
  }

  private claimBatch(jobId: string, batch: Batch) {
    const key = `fr:desktop-seen:v1:${this.userId}`;
    const parsed = seenSchema.safeParse(
      JSON.parse(localStorage.getItem(key) ?? "[]"),
    );
    const seen = parsed.success
      ? parsed.data.filter((item) => Date.now() - item.at < 300000)
      : [];
    const events = [...batch.events.values()].filter(
      (event) =>
        Date.now() - Date.parse(event.createdAt) <= 300000 &&
        !seen.some((item) => item.id === event.id),
    );
    this.pending.delete(jobId);
    if (events.length)
      localStorage.setItem(
        key,
        JSON.stringify(
          [
            ...seen,
            ...events.map((event) => ({ id: event.id, at: Date.now() })),
          ].slice(-512),
        ),
      );
    return events;
  }

  dispose() {
    this.disposed = true;
    clearInterval(this.heartbeat);
    this.pending.clear();
    this.channel.close();
    window.removeEventListener("focus", this.presence);
    window.removeEventListener("blur", this.presence);
    document.removeEventListener("visibilitychange", this.presence);
  }
}

export function createDesktopCoordinator(userId: string, present: Present) {
  return browserNotificationsSupported()
    ? new DesktopCoordinator(userId, present)
    : { receive() {}, dispose() {} };
}
