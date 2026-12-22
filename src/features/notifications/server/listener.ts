import "server-only";
import { Client } from "pg";
import { z } from "zod";
import { getServerEnv } from "@/shared/server/env";
import { RequestError } from "@/shared/server/errors";
import {
  JOB_CHANGE_CHANNEL,
  parseJobChange,
  readJobChangeRecipients,
  type JobChange,
  type JobChangeAudience,
} from "@/features/jobs/server/change-contract";
import { NOTIFICATION_CHANNEL } from "./write-contract";

type Subscriber = {
  userId: string;
  wake: () => void;
  unavailable: () => void;
  jobSync: () => void;
  jobChanged: (jobId: string) => void;
};
class NotificationListener {
  private subscribers = new Set<Subscriber>();
  private client?: Client;
  private timer?: ReturnType<typeof setTimeout>;
  private connecting = false;
  private retry = 500;
  private ready = false;
  private pendingJobs = new Map<string, JobChangeAudience>();
  private jobTimer?: ReturnType<typeof setTimeout>;
  private routingJobs = false;

  get subscriberCount() {
    return this.subscribers.size;
  }

  subscribe(subscription: Subscriber) {
    this.assertCapacity(subscription.userId);
    this.subscribers.add(subscription);
    if (!this.ready) void this.connect();
    return () => {
      this.subscribers.delete(subscription);
      if (!this.subscribers.size) this.stop();
    };
  }

  get isReady() {
    return this.ready;
  }

  assertCapacity(userId: string) {
    if (
      this.subscribers.size >= 128 ||
      [...this.subscribers].filter((s) => s.userId === userId).length >= 8
    )
      throw new RequestError(429, "Đã mở quá nhiều kết nối thông báo.");
  }

  private async connect() {
    if (this.client || this.connecting || !this.subscribers.size) return;
    this.connecting = true;
    const client = new Client({
      connectionString: getServerEnv().DATABASE_URL,
      connectionTimeoutMillis: 5000,
      query_timeout: 5000,
      keepAlive: true,
      application_name: "framerelay-notifications",
    });
    this.client = client;
    const failed = () => {
      if (this.client !== client) return;
      this.client = undefined;
      this.clearJobs();
      void client.end().catch(() => {});
      for (const subscriber of [...this.subscribers]) subscriber.unavailable();
      this.schedule();
    };
    client.on("error", failed);
    client.on("end", failed);
    client.on("notification", (message) => {
      if (
        message.channel === NOTIFICATION_CHANNEL &&
        z.uuid().safeParse(message.payload).success
      )
        this.wake();
      if (message.channel === JOB_CHANGE_CHANNEL && this.ready) {
        const change = parseJobChange(message.payload);
        if (change) this.queueJob(change);
      }
    });
    try {
      await client.connect();
      await client.query(`LISTEN ${NOTIFICATION_CHANNEL}`);
      await client.query(`LISTEN ${JOB_CHANGE_CHANNEL}`);
      if (this.client !== client) return;
      this.ready = true;
      this.retry = 500;
      this.syncJobs();
      this.wake();
    } catch {
      failed();
    } finally {
      this.connecting = false;
      if (!this.client && this.subscribers.size) this.schedule();
    }
  }

  private schedule() {
    if (this.timer || !this.subscribers.size) return;
    this.timer = setTimeout(() => {
      this.timer = undefined;
      void this.connect();
    }, this.retry);
    this.timer.unref();
    this.retry = Math.min(30000, this.retry * 2);
  }
  private wake() {
    for (const subscriber of this.subscribers) subscriber.wake();
  }
  private syncJobs() {
    for (const subscriber of this.subscribers) subscriber.jobSync();
  }

  private queueJob({ jobId, audience }: JobChange) {
    // Coalescing must never narrow an audience that is already waiting.
    if (this.pendingJobs.get(jobId) !== "all")
      this.pendingJobs.set(jobId, audience);
    if (this.pendingJobs.size > 256) {
      this.pendingJobs.clear();
      this.syncJobs();
    }
    this.scheduleJobs();
  }

  private scheduleJobs() {
    if (this.jobTimer || this.routingJobs || !this.pendingJobs.size) return;
    this.jobTimer = setTimeout(() => {
      this.jobTimer = undefined;
      void this.routeJobs();
    }, 50);
    this.jobTimer.unref();
  }

  private async routeJobs() {
    const client = this.client;
    this.routingJobs = true;
    try {
      for (const [jobId, audience] of this.pendingJobs) {
        this.pendingJobs.delete(jobId);
        try {
          const recipients = await readJobChangeRecipients({
            jobId,
            audience,
          });
          if (this.client !== client) break;
          for (const subscriber of this.subscribers)
            if (recipients.has(subscriber.userId)) subscriber.jobChanged(jobId);
        } catch (error) {
          console.error("Job change routing failed", {
            jobId,
            errorType: error instanceof Error ? error.name : typeof error,
          });
        }
      }
    } finally {
      this.routingJobs = false;
      this.scheduleJobs();
    }
  }

  private clearJobs() {
    this.ready = false;
    this.pendingJobs.clear();
    if (this.jobTimer) clearTimeout(this.jobTimer);
    this.jobTimer = undefined;
  }

  private stop() {
    this.clearJobs();
    if (this.timer) clearTimeout(this.timer);
    this.timer = undefined;
    const client = this.client;
    this.client = undefined;
    if (client) void client.end().catch(() => {});
  }
}

const processState = globalThis as typeof globalThis & {
  frameRelayListener?: NotificationListener;
};
export const notificationListener = (processState.frameRelayListener ??=
  new NotificationListener());
