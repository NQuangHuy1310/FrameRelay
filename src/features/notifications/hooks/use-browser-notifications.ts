"use client";
import { useState, useSyncExternalStore } from "react";
import {
  browserNotificationsSupported,
  readBrowserPreference,
  writeBrowserPreference,
} from "../browser-preferences";

function subscribe(change: () => void) {
  window.addEventListener("storage", change);
  window.addEventListener("focus", change);
  window.addEventListener("fr:desktop-preference", change);
  return () => {
    window.removeEventListener("storage", change);
    window.removeEventListener("focus", change);
    window.removeEventListener("fr:desktop-preference", change);
  };
}
function snapshot(userId: string) {
  return browserNotificationsSupported()
    ? `${Notification.permission}:${readBrowserPreference(userId)}`
    : "unsupported";
}
export function useBrowserNotifications(userId: string) {
  const value = useSyncExternalStore(
    subscribe,
    () => snapshot(userId),
    () => "loading",
  );
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [permission, preference] = value.split(":");
  const enabled = preference === "true";
  const status =
    value === "loading"
      ? "Đang kiểm tra…"
      : value === "unsupported"
        ? "Không hỗ trợ trên trình duyệt này"
        : permission === "denied"
          ? "Bị chặn · đổi quyền trong cài đặt trình duyệt"
          : permission === "granted" && enabled
            ? "Đã bật"
            : "Chưa bật";
  async function toggle() {
    if (!browserNotificationsSupported()) return;
    setBusy(true);
    setMessage("");
    try {
      const permission = enabled
        ? Notification.permission
        : await Notification.requestPermission();
      if (!writeBrowserPreference(userId, !enabled && permission === "granted"))
        setMessage("Không lưu được tùy chọn trong trình duyệt.");
      window.dispatchEvent(new Event("fr:desktop-preference"));
    } catch {
      setMessage(
        "Không bật được thông báo. Bạn vẫn có thể dùng chuông trong ứng dụng.",
      );
    } finally {
      setBusy(false);
    }
  }
  function test() {
    try {
      new Notification("FrameRelay · thông báo thử", {
        body: "Bạn đã bật thông báo cho trình duyệt này.",
        tag: `fr-test:${userId}`,
      });
    } catch {
      setMessage("Trình duyệt không hiển thị được thông báo thử.");
    }
  }
  return {
    status,
    enabled,
    message,
    busy,
    supported: !["loading", "unsupported"].includes(value),
    toggle,
    test,
  };
}
