"use client";

import { Button } from "@/shared/components/ui/button";
import { ContentLoading } from "@/shared/components/molecules/content-loading";
import { cn } from "@/shared/lib/utils";
import {
  useNotifications,
  useReadNotification,
} from "../hooks/use-notifications";
import { useNotificationLoadMore } from "../hooks/use-notification-load-more";
import { NotificationItem } from "./notification-item";

type Query = ReturnType<typeof useNotifications>;

export function NotificationFeed({
  userId,
  className,
  onNavigate,
}: {
  userId: string;
  className?: string;
  onNavigate?: () => void;
}) {
  const query = useNotifications(userId);
  const read = useReadNotification(userId);
  const items = query.data?.pages.flatMap((page) => page.items) ?? [];
  const { scrollRef, sentinelRef } = useNotificationLoadMore(
    Boolean(query.hasNextPage && !query.isFetching && !query.isError),
    query.fetchNextPage,
  );
  return (
    <div
      ref={scrollRef}
      role="region"
      aria-label="Danh sách thông báo"
      tabIndex={0}
      className={cn(
        "min-h-0 overflow-y-auto overscroll-contain outline-offset-2",
        className,
      )}
    >
      {query.isPending ? <ContentLoading label="Đang tải thông báo…" /> : null}
      {read.isError ? (
        <p role="alert" className="mb-3 text-sm text-destructive">
          {read.error.message}
        </p>
      ) : null}
      {!query.isPending && !query.isError && items.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Bạn chưa có thông báo.
        </p>
      ) : null}
      <ul className="divide-y divide-border/60">
        {items.map((item) => (
          <NotificationItem
            key={item.id}
            item={item}
            pending={read.isPending && read.variables === item.id}
            onRead={read.mutate}
            onNavigate={onNavigate}
          />
        ))}
      </ul>
      <div ref={sentinelRef} className="pt-3">
        <NotificationFeedStatus query={query} hasItems={items.length > 0} />
      </div>
    </div>
  );
}

function NotificationFeedStatus({
  query,
  hasItems,
}: {
  query: Query;
  hasItems: boolean;
}) {
  if (query.isError)
    return (
      <div role="alert" className="space-y-2 py-3 text-sm">
        <p>{query.error?.message}</p>
        <Button
          variant="outline"
          disabled={query.isFetching}
          onClick={() =>
            void (query.isFetchNextPageError
              ? query.fetchNextPage()
              : query.refetch())
          }
        >
          Thử lại
        </Button>
      </div>
    );
  return (
    <div
      className="text-center text-xs text-muted-foreground"
      aria-live="polite"
    >
      {query.isFetchingNextPage ? (
        <p role="status">Đang tải thêm thông báo…</p>
      ) : null}
      {query.hasNextPage ? (
        <Button
          variant="ghost"
          disabled={query.isFetching}
          onClick={() => void query.fetchNextPage()}
        >
          Tải thêm thông báo
        </Button>
      ) : null}
      {!query.hasNextPage && hasItems ? (
        <p className="py-2">Đã hiển thị toàn bộ thông báo.</p>
      ) : null}
    </div>
  );
}
