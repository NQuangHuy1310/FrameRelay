"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import { useNotifications } from "../hooks/use-notifications";
import { NotificationFeed } from "./notification-feed";

export function NotificationBell({ userId }: { userId: string }) {
  const [open, setOpen] = useState(false);
  const query = useNotifications(userId);
  const unread = query.data?.pages[0]?.unreadCount;
  const label =
    unread === undefined ? "Thông báo" : `Thông báo, ${unread} chưa đọc`;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button variant="ghost" size="icon" className="relative size-11" />
        }
        aria-label={label}
        title={label}
      >
        <Bell aria-hidden="true" className="size-[18px]" />
        {unread ? (
          <span
            aria-hidden="true"
            className="absolute top-0 right-0 min-w-4 rounded-full bg-primary px-1 text-[10px] leading-4 text-primary-foreground"
          >
            {unread > 99 ? "99+" : unread}
          </span>
        ) : null}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="flex max-h-[min(36rem,75dvh)] w-[min(24rem,calc(100vw-1rem))] flex-col gap-0 overflow-hidden p-0"
      >
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b p-3">
          <PopoverTitle>Thông báo</PopoverTitle>
          <Button
            variant="ghost"
            size="sm"
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            Tải lại
          </Button>
        </div>
        {open ? (
          <NotificationFeed
            userId={userId}
            className="flex-1"
            onNavigate={() => setOpen(false)}
          />
        ) : null}
        <Link
          href="/notifications"
          onClick={() => setOpen(false)}
          className="shrink-0 border-t p-3 text-center text-sm text-primary underline-offset-4 hover:underline"
        >
          Xem tất cả thông báo
        </Link>
      </PopoverContent>
    </Popover>
  );
}
