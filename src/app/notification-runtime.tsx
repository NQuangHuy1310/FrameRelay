"use client";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import type { StreamState } from "@/features/notifications/notification-stream-client";
import { NotificationBell } from "@/features/notifications/components/notification-bell";
import { startNotificationRuntime } from "./notification-runtime-controller";

export function NotificationRuntime({ userId }: { userId: string }) {
  const cache = useQueryClient();
  const router = useRouter();
  const [state, setState] = useState<StreamState>("connecting");
  useEffect(
    () =>
      startNotificationRuntime({
        userId,
        cache,
        navigate: (url) => router.push(url),
        refresh: () => router.refresh(),
        state: setState,
      }),
    [userId, cache, router],
  );
  return (
    <div className="flex items-center gap-2">
      {state !== "connected" ? (
        <span className="max-w-36 text-xs text-muted-foreground" role="status">
          {state === "connecting"
            ? "Đang kết nối…"
            : "Mất kết nối · đang thử lại"}
        </span>
      ) : null}
      <NotificationBell userId={userId} />
    </div>
  );
}
