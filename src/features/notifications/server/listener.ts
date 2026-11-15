import "server-only";
import { Client } from "pg";
import { z } from "zod";
import { getServerEnv } from "@/shared/server/env";
import { RequestError } from "@/shared/server/errors";
import { NOTIFICATION_CHANNEL } from "./write-contract";

type Subscriber = { userId: string; wake: () => void; unavailable: () => void };
class NotificationListener {
  private subscribers = new Set<Subscriber>();
  private client?: Client;
  private timer?: ReturnType<typeof setTimeout>;
  private connecting = false;
  private retry = 500;

  get subscriberCount() {
    return this.subscribers.size;
  }

  subscribe(userId: string, wake: () => void, unavailable: () => void) {
    this.assertCapacity(userId);
    const subscription = { userId, wake, unavailable };
    this.subscribers.add(subscription);
    void this.connect();
    return () => {
      this.subscribers.delete(subscription);
      if (!this.subscribers.size) this.stop();
    };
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
    });
    try {
      await client.connect();
      await client.query(`LISTEN ${NOTIFICATION_CHANNEL}`);
      this.retry = 500;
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
  private stop() {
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
