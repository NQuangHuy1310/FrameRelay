"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/shared/components/ui/button";
import { ContentLoading } from "@/shared/components/molecules/content-loading";
import { useJobActivity } from "../hooks/use-job-activity";
import { useActivityLoadMore } from "../hooks/use-activity-load-more";
import type { ActivityAction } from "../schemas";
import { JobActivityFilter } from "./job-activity-filter";
import { JobActivityItem } from "./job-activity-item";

export function JobActivityFeed({ jobId }: { jobId: string }) {
  const [action, setAction] = useState<ActivityAction | "all">("all");
  const [actorId, setActorId] = useState("");
  const queryClient = useQueryClient();
  const query = useJobActivity(jobId, true, action, actorId);
  const initialData = queryClient.getQueryData<NonNullable<typeof query.data>>([
    "activity",
    jobId,
    "feed",
    "all",
    "",
  ]);
  const actors =
    query.data?.pages[0]?.actors ?? initialData?.pages[0]?.actors ?? [];
  return (
    <>
      <JobActivityFilter
        value={action}
        onChange={setAction}
        total={query.data?.pages[0]?.total}
        actors={actors}
        actorId={actorId}
        onActorChange={setActorId}
      />
      <ActivityList
        key={`${action}:${actorId}`}
        query={query}
        filtered={action !== "all" || Boolean(actorId)}
      />
    </>
  );
}

function ActivityList({
  query,
  filtered,
}: {
  query: ActivityQuery;
  filtered: boolean;
}) {
  const entries = query.data?.pages.flatMap((page) => page.items) ?? [];
  const { scrollRef, sentinelRef } = useActivityLoadMore(
    Boolean(query.hasNextPage && !query.isFetching && !query.isError),
    query.fetchNextPage,
  );
  return (
    <div
      ref={scrollRef}
      role="region"
      aria-label="Danh sách lịch sử"
      tabIndex={0}
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 outline-offset-2"
    >
      <ActivityQueryStatus query={query} />
      {!query.isPending && !query.isError && entries.length === 0 ? (
        <p className="py-8 text-center text-muted-foreground">
          {filtered
            ? "Không có thao tác phù hợp với bộ lọc."
            : "Chưa có thao tác được ghi nhận."}
        </p>
      ) : null}
      <ol className="divide-y">
        {entries.map((entry) => (
          <JobActivityItem key={entry.id} entry={entry} />
        ))}
      </ol>
      <div ref={sentinelRef}>
        <ActivityLoadStatus query={query} hasEntries={entries.length > 0} />
      </div>
    </div>
  );
}

type ActivityQuery = ReturnType<typeof useJobActivity>;

function ActivityQueryStatus({ query }: { query: ActivityQuery }) {
  return (
    <>
      {query.isPending ? <ContentLoading label="Đang tải lịch sử…" /> : null}
      {query.isError ? (
        <div role="alert" className="space-y-2 py-4">
          <p>{query.error.message}</p>
          <Button
            variant="outline"
            onClick={() =>
              void (query.isFetchNextPageError
                ? query.fetchNextPage()
                : query.refetch())
            }
          >
            Thử lại
          </Button>
        </div>
      ) : null}
    </>
  );
}

function ActivityLoadStatus({
  query,
  hasEntries,
}: {
  query: ActivityQuery;
  hasEntries: boolean;
}) {
  return (
    <div className="py-4 text-center" aria-live="polite">
      {query.isFetchingNextPage ? (
        <ContentLoading label="Đang tải thêm lịch sử…" />
      ) : null}
      {query.hasNextPage && !query.isError ? (
        <Button
          variant="ghost"
          disabled={query.isFetching}
          onClick={() => void query.fetchNextPage()}
        >
          Tải thêm
        </Button>
      ) : null}
      {!query.hasNextPage && hasEntries ? (
        <p className="text-xs text-muted-foreground">
          Đã hiển thị toàn bộ lịch sử.
        </p>
      ) : null}
    </div>
  );
}
