import {
  QueryClient,
  InfiniteQueryObserver,
  QueryObserver,
} from "@tanstack/react-query";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createJobSyncController } from "../src/app/job-sync-controller";

let cache: QueryClient;
let browser: EventTarget & { hidden: boolean };
let verify: ReturnType<typeof vi.fn<() => Promise<boolean>>>;
let controller: ReturnType<typeof createJobSyncController>;

beforeEach(() => {
  vi.useFakeTimers();
  browser = Object.assign(new EventTarget(), { hidden: false });
  vi.stubGlobal("document", browser);
  cache = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  verify = vi.fn(async () => true);
  controller = createJobSyncController({ cache, userId: "user", verify });
  controller.setConnected(true);
});

afterEach(() => {
  controller.dispose();
  cache.clear();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function observe(queryKey: string[]) {
  const queryFn = vi.fn(async () => "data");
  const observer = new QueryObserver(cache, { queryKey, queryFn });
  return { calls: queryFn, stop: observer.subscribe(() => {}) };
}

it("bounds continuous signals and scopes Job, history, queue and badge refreshes", async () => {
  const same = observe(["jobs", "a", "review"]);
  const other = observe(["jobs", "b", "review"]);
  const history = observe(["submissions", "queue-history", "user", "a"]);
  const list = observe(["jobs", "group", "a"]);
  const queue = observe(["work-queue", "user", "badge"]);
  for (let i = 0; i < 28; i++) {
    controller.changed("a");
    await vi.advanceTimersByTimeAsync(100);
  }
  expect(same.calls).toHaveBeenCalledTimes(4);
  expect(history.calls).toHaveBeenCalledTimes(4);
  expect(queue.calls).toHaveBeenCalledTimes(3);
  expect(other.calls).toHaveBeenCalledOnce();
  expect(list.calls).toHaveBeenCalledOnce();
  expect(verify).toHaveBeenCalledTimes(3);
  for (const query of [same, other, history, list, queue]) query.stop();
});

it("keeps an in-flight page and refreshes again after a signal arrives during refetch", async () => {
  let release: (() => void) | undefined;
  const queryFn = vi.fn(
    async ({
      pageParam,
      signal,
    }: {
      pageParam: number;
      signal: AbortSignal;
    }) => {
      if (pageParam === 2 && !release)
        await new Promise<void>((resolve) => {
          release = resolve;
        });
      expect(signal.aborted).toBe(false);
      return pageParam;
    },
  );
  const observer = new InfiniteQueryObserver(cache, {
    queryKey: ["jobs", "a", "review"],
    queryFn,
    initialPageParam: 1,
    getNextPageParam: (page) => (page === 1 ? 2 : undefined),
  });
  const stop = observer.subscribe(() => {});
  await vi.advanceTimersByTimeAsync(0);
  const next = observer.fetchNextPage();
  controller.changed("a");
  await vi.advanceTimersByTimeAsync(500);
  expect(queryFn).toHaveBeenCalledTimes(2);
  release?.();
  await next;
  await vi.advanceTimersByTimeAsync(10);
  expect(queryFn).toHaveBeenCalledTimes(4);
  expect(observer.getCurrentResult().data?.pages).toEqual([1, 2]);
  stop();

  let endRead: (() => void) | undefined;
  const reading = vi.fn(async () => {
    if (reading.mock.calls.length === 2)
      await new Promise<void>((resolve) => {
        endRead = resolve;
      });
    return "result";
  });
  const activity = new QueryObserver(cache, {
    queryKey: ["activity", "a"],
    queryFn: reading,
  });
  const unsubscribe = activity.subscribe(() => {});
  controller.changed("a");
  await vi.advanceTimersByTimeAsync(1000);
  controller.changed("a");
  await vi.advanceTimersByTimeAsync(1000);
  expect(reading).toHaveBeenCalledTimes(2);
  endRead?.();
  await vi.advanceTimersByTimeAsync(10);
  expect(reading).toHaveBeenCalledTimes(3);
  unsubscribe();
});

it("defers hidden tabs, refreshes all active Job queries offline and stops after dispose", async () => {
  const review = observe(["jobs", "a", "review"]);
  const history = observe(["activity", "b"]);
  browser.hidden = true;
  controller.changed("a");
  await vi.advanceTimersByTimeAsync(1500);
  expect(verify).not.toHaveBeenCalled();
  browser.hidden = false;
  browser.dispatchEvent(new Event("visibilitychange"));
  await vi.advanceTimersByTimeAsync(10);
  expect(review.calls).toHaveBeenCalledTimes(2);
  expect(history.calls).toHaveBeenCalledOnce();

  controller.setConnected(false);
  await vi.advanceTimersByTimeAsync(10000);
  expect(review.calls).toHaveBeenCalledTimes(3);
  expect(history.calls).toHaveBeenCalledTimes(2);
  controller.changed("a");
  controller.dispose();
  await vi.advanceTimersByTimeAsync(20000);
  expect(review.calls).toHaveBeenCalledTimes(3);
  review.stop();
  history.stop();
});

it("recovers from a transient session check without staying on fallback polling", async () => {
  const review = observe(["jobs", "a", "review"]);
  verify.mockRejectedValueOnce(new Error("Session check unavailable"));
  controller.changed("a");
  await vi.advanceTimersByTimeAsync(500);
  expect(review.calls).toHaveBeenCalledOnce();
  await vi.advanceTimersByTimeAsync(10000);
  expect(review.calls).toHaveBeenCalledTimes(2);
  await vi.advanceTimersByTimeAsync(20000);
  expect(review.calls).toHaveBeenCalledTimes(2);
  review.stop();
});

it("retains the pagination error until the user can retry the missing page", async () => {
  let fail = true;
  const queryFn = vi.fn(async ({ pageParam }: { pageParam: number }) => {
    if (pageParam === 2 && fail) throw new Error("Page unavailable");
    return pageParam;
  });
  const observer = new InfiniteQueryObserver(cache, {
    queryKey: ["work-queue", "user"],
    queryFn,
    initialPageParam: 1,
    getNextPageParam: (page) => (page === 1 ? 2 : undefined),
  });
  const stop = observer.subscribe(() => {});
  await vi.advanceTimersByTimeAsync(0);
  await observer.fetchNextPage();
  controller.changed("a");
  await vi.advanceTimersByTimeAsync(500);
  expect(observer.getCurrentResult().isFetchNextPageError).toBe(true);
  expect(observer.getCurrentResult().data?.pages).toEqual([1]);

  fail = false;
  await observer.fetchNextPage();
  await vi.advanceTimersByTimeAsync(10);
  expect(queryFn).toHaveBeenCalledTimes(5);
  expect(observer.getCurrentResult().data?.pages).toEqual([1, 2]);
  stop();
});

it("spaces actual refetches after a query waited for an earlier read to finish", async () => {
  let finish = () => {};
  const initial = new Promise<void>((resolve) => {
    finish = resolve;
  });
  const queryFn = vi.fn(async () => {
    await initial;
    return "data";
  });
  const observer = new QueryObserver(cache, {
    queryKey: ["jobs", "a"],
    queryFn,
  });
  const stop = observer.subscribe(() => {});
  controller.changed("a");
  await vi.advanceTimersByTimeAsync(900);
  finish();
  await vi.advanceTimersByTimeAsync(10);
  expect(queryFn).toHaveBeenCalledTimes(2);
  controller.changed("a");
  await vi.advanceTimersByTimeAsync(500);
  expect(queryFn).toHaveBeenCalledTimes(2);
  await vi.advanceTimersByTimeAsync(500);
  expect(queryFn).toHaveBeenCalledTimes(3);
  stop();
});
