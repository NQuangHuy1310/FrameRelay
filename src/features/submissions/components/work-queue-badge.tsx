"use client";
import { useWorkQueue } from "../hooks/use-work-queue";
export function WorkQueueBadge({ userId }: { userId: string }) {
  const query = useWorkQueue(userId, { mode: "action", limit: "1" }, false);
  const count = query.data?.pages[0].totals.action;
  return count ? (
    <span
      className="ml-auto rounded-full bg-muted px-2 text-xs tabular-nums"
      aria-label={`${count} Job cần hành động`}
    >
      {count}
    </span>
  ) : null;
}
