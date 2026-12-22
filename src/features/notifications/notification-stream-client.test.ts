import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { connectNotificationStream } from "./notification-stream-client";

class FakeSource {
  static instances: FakeSource[] = [];
  listeners = new Map<string, (event: Event) => void>();
  onerror?: (event: Event) => void;
  closed = false;
  constructor(public url: string) {
    FakeSource.instances.push(this);
  }
  addEventListener(name: string, callback: (event: Event) => void) {
    this.listeners.set(name, callback);
  }
  close() {
    this.closed = true;
  }
  send(name: string, body: unknown) {
    this.listeners.get(name)?.(
      new MessageEvent(name, { data: JSON.stringify(body) }),
    );
  }
}
const event = {
  version: 1,
  id: "e04d700f-a9fd-4501-9590-a58479285fba",
  cursor: 5,
  kind: "submission.ready",
  groupId: "59084e66-e94e-4af0-b4cd-c16ebcb41077",
  jobId: "8e95c409-50c9-4cd9-8432-729c60e00942",
  submissionId: "313a2913-aefe-4399-bdbc-4a4b373791bf",
  createdAt: "2026-11-11T00:00:00.000Z",
};

describe("notification stream recovery", () => {
  beforeEach(() => {
    FakeSource.instances = [];
    vi.useFakeTimers();
    vi.stubGlobal("EventSource", FakeSource);
    vi.spyOn(Math, "random").mockReturnValue(0);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
  it("starts at a baseline, deduplicates replay and resumes after the durable cursor", () => {
    const callbacks = {
      event: vi.fn(),
      ready: vi.fn(),
      jobChanged: vi.fn(),
      jobSync: vi.fn(),
      state: vi.fn(),
      ended: vi.fn(),
    };
    const stop = connectNotificationStream(callbacks);
    const first = FakeSource.instances[0];
    expect(first.url).toBe("/api/notifications/stream");
    first.send("ready", { cursor: 4 });
    expect(callbacks.event).not.toHaveBeenCalled();
    first.send("notification", event);
    first.send("notification", event);
    expect(callbacks.event).toHaveBeenCalledTimes(1);
    first.send("job-sync", { version: 1 });
    first.send("job-changed", { version: 1, jobId: event.jobId });
    expect(callbacks.jobSync).toHaveBeenCalledOnce();
    expect(callbacks.jobChanged).toHaveBeenCalledWith(event.jobId);
    expect(callbacks.event).toHaveBeenCalledOnce();
    first.send("cursor", { cursor: 7 });
    first.onerror?.(new Event("error"));
    expect(first.closed).toBe(true);
    vi.advanceTimersByTime(1000);
    expect(FakeSource.instances[1].url).toBe(
      "/api/notifications/stream?after=7",
    );
    stop();
    FakeSource.instances[1].send("notification", { ...event, cursor: 8 });
    expect(callbacks.event).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(60000);
    expect(FakeSource.instances).toHaveLength(2);
  });
  it("resets an invalid cursor and stops permanently on session expiry", () => {
    const callbacks = {
      event: vi.fn(),
      ready: vi.fn(),
      jobChanged: vi.fn(),
      jobSync: vi.fn(),
      state: vi.fn(),
      ended: vi.fn(),
    };
    const stop = connectNotificationStream(callbacks);
    FakeSource.instances[0].send("ready", { cursor: 5 });
    FakeSource.instances[0].send("reset", {});
    vi.advanceTimersByTime(1000);
    const fresh = FakeSource.instances[1];
    expect(fresh.url).toBe("/api/notifications/stream");
    fresh.send("session-ended", {});
    expect(callbacks.ended).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(60000);
    expect(FakeSource.instances).toHaveLength(2);
    stop();
  });
});
