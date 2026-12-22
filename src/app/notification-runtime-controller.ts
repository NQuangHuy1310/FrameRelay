"use client";
import type { QueryClient } from "@tanstack/react-query";
import { authClient } from "@/features/auth/client";
import { createJobSyncController } from "./job-sync-controller";
import { createBrowserDelivery } from "@/features/notifications/browser-delivery";
import { createDesktopCoordinator } from "@/features/notifications/desktop-coordinator";
import {
  connectNotificationStream,
  type StreamState,
} from "@/features/notifications/notification-stream-client";

type Options = {
  userId: string;
  cache: QueryClient;
  navigate: (url: string) => void;
  refresh: () => void;
  state: (state: StreamState) => void;
};
export function startNotificationRuntime(options: Options) {
  const { userId, cache } = options;
  let alive = true;
  let stop = () => {};
  const jobs = createJobSyncController({ userId, cache, verify: sameAccount });
  const refresh = () => {
    void cache.invalidateQueries({ queryKey: ["notifications", userId] });
  };
  const delivery = createBrowserDelivery({
    userId,
    verify: sameAccount,
    navigate: options.navigate,
    read: refresh,
  });
  const desktop = createDesktopCoordinator(userId, delivery.present);
  const shutdown = () => {
    alive = false;
    stop();
    jobs.dispose();
    desktop.dispose();
    delivery.dispose();
  };
  const accountEnded = () => {
    if (alive) {
      shutdown();
      cache.clear();
      options.refresh();
    }
  };
  let checking: Promise<boolean> | undefined;
  function sameAccount() {
    return (checking ??= verifyAccount().finally(() => {
      checking = undefined;
    }));
  }
  async function verifyAccount() {
    if (!alive) return false;
    const session = await authClient.getSession({
      fetchOptions: { cache: "no-store", signal: AbortSignal.timeout(8000) },
    });
    if (!alive) return false;
    if (session.error) throw new Error("Session check unavailable");
    if (session.data?.user.id !== userId) {
      accountEnded();
      return false;
    }
    return true;
  }
  stop = connectNotificationStream({
    state: (state) => {
      if (state !== "connected") jobs.setConnected(false);
      options.state(state);
    },
    jobSync: () => {
      jobs.setConnected(true);
      jobs.changed();
    },
    jobChanged: (jobId) => jobs.changed(jobId),
    ready: refresh,
    ended: accountEnded,
    event: (event) => {
      void sameAccount()
        .then((valid) => {
          if (!valid) return;
          refresh();
          jobs.changed(event.jobId);
          desktop.receive(event);
        })
        .catch(() => options.state("offline"));
    },
  });
  const check = () => {
    void sameAccount().catch(() => {
      if (alive) options.state("offline");
    });
  };
  const interval = setInterval(check, 15000);
  window.addEventListener("focus", check);
  return () => {
    clearInterval(interval);
    window.removeEventListener("focus", check);
    shutdown();
  };
}
