import type { Query, QueryClient } from "@tanstack/react-query";

type Options = {
  cache: QueryClient;
  userId: string;
  verify: () => Promise<boolean>;
};
type Batch = {
  delay: number;
  spacing: number;
  due: number;
  last: number;
};
const batch = (delay: number, spacing: number): Batch => ({
  delay,
  spacing,
  due: Infinity,
  last: -Infinity,
});

function canRefresh({ state }: Query) {
  return (
    state.fetchStatus === "idle" &&
    !(state.status === "error" && state.fetchMeta?.fetchMore)
  );
}

export function createJobSyncController(options: Options) {
  return new JobSyncController(options);
}

class JobSyncController {
  private job = batch(300, 1000);
  private queue = batch(300, 2000);
  private ids = new Set<string>();
  private all = false;
  private waiting = new Set<Query>();
  private lastRefresh = new WeakMap<Query, number>();
  private timer?: ReturnType<typeof setTimeout>;
  private fallback: ReturnType<typeof setInterval>;
  private unsubscribe: () => void;
  private connected = false;
  private needsRetry = false;
  private disposed = false;
  private flushing = false;

  constructor(private options: Options) {
    this.unsubscribe = options.cache.getQueryCache().subscribe(({ type }) => {
      if (
        type === "updated" ||
        type === "observerRemoved" ||
        type === "removed"
      )
        this.schedule();
    });
    this.fallback = setInterval(() => {
      if (!this.connected || this.needsRetry) this.changed();
    }, 10000);
    document.addEventListener("visibilitychange", this.schedule);
  }

  setConnected(connected: boolean) {
    this.connected = connected;
  }

  changed(jobId?: string) {
    if (this.disposed) return;
    if (jobId && !this.all) this.ids.add(jobId);
    if (!jobId || this.ids.size > 256) {
      this.all = true;
      this.ids.clear();
    }
    const now = Date.now();
    for (const lane of [this.job, this.queue])
      lane.due = Math.min(
        lane.due,
        Math.max(now + lane.delay, lane.last + lane.spacing),
      );
    this.schedule();
  }

  private schedule = () => {
    if (this.timer) clearTimeout(this.timer);
    this.timer = undefined;
    if (this.disposed || this.flushing || document.hidden) return;
    const now = Date.now();
    let due = Math.min(this.job.due, this.queue.due);
    for (const query of this.waiting) {
      if (!query.isActive()) due = Math.min(due, now);
      else if (canRefresh(query))
        due = Math.min(due, Math.max(now, this.refreshDue(query)));
    }
    if (due !== Infinity)
      this.timer = setTimeout(() => void this.flush(), Math.max(0, due - now));
  };

  private refreshDue(query: Query) {
    const lane = query.queryKey[0] === "work-queue" ? this.queue : this.job;
    return (this.lastRefresh.get(query) ?? -Infinity) + lane.spacing;
  }

  private collect(now: number) {
    const { cache, userId } = this.options;
    if (this.job.due <= now) {
      for (const query of cache.getQueryCache().findAll({
        type: "active",
        predicate: (query) => this.matchesJob(query),
      }))
        this.waiting.add(query);
      this.ids.clear();
      this.all = false;
      this.job.due = Infinity;
      this.job.last = now;
    }
    if (this.queue.due <= now) {
      for (const query of cache.getQueryCache().findAll({
        type: "active",
        queryKey: ["work-queue", userId],
      }))
        this.waiting.add(query);
      this.queue.due = Infinity;
      this.queue.last = now;
    }
    for (const query of this.waiting)
      if (!query.isActive()) this.waiting.delete(query);
  }

  private matchesJob(query: Query) {
    const [feature, scope, id, queueJob] = query.queryKey;
    let jobId: unknown;
    if (feature === "jobs" && scope !== "group") jobId = scope;
    if (feature === "activity") jobId = scope;
    if (feature === "submissions" && scope === "job") jobId = id;
    if (feature === "submissions" && scope === "queue-history")
      jobId = queueJob;
    if (feature === "submissions" && query.queryKey.length === 2) {
      const data = query.state.data as
        { submission?: { jobId?: string } } | undefined;
      jobId = data?.submission?.jobId;
      if (this.all) return true;
    }
    return typeof jobId === "string" && (this.all || this.ids.has(jobId));
  }

  private async flush() {
    this.timer = undefined;
    if (this.disposed || document.hidden) return;
    const now = Date.now();
    this.collect(now);
    // A page request in flight may have started before the latest change.
    const idle = [...this.waiting].filter(
      (query) => canRefresh(query) && this.refreshDue(query) <= now,
    );
    if (!idle.length) {
      this.schedule();
      return;
    }
    this.flushing = true;
    try {
      const valid = await this.options.verify();
      this.needsRetry = false;
      if (!valid) {
        for (const query of idle) this.waiting.delete(query);
        return;
      }
      if (this.disposed || document.hidden) return;
      const { cache } = this.options;
      const refreshing = new Set<Query>();
      for (const query of idle) {
        if (!canRefresh(query)) continue;
        this.waiting.delete(query);
        if (query.isActive()) {
          this.lastRefresh.set(query, Date.now());
          refreshing.add(query);
        }
      }
      if (refreshing.size)
        void cache.invalidateQueries(
          { predicate: (query) => refreshing.has(query) },
          { cancelRefetch: false },
        );
    } catch {
      // Retry on the next change, reconnect or fallback tick.
      for (const query of idle) this.waiting.delete(query);
      this.needsRetry = true;
    } finally {
      this.flushing = false;
      this.schedule();
    }
  }

  dispose() {
    this.disposed = true;
    if (this.timer) clearTimeout(this.timer);
    clearInterval(this.fallback);
    this.unsubscribe();
    document.removeEventListener("visibilitychange", this.schedule);
    this.waiting.clear();
    this.ids.clear();
  }
}
