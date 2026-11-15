"use client";
import { Button } from "@/shared/components/ui/button";
import { useBrowserNotifications } from "../hooks/use-browser-notifications";

export function BrowserNotificationSettings({ userId }: { userId: string }) {
  const settings = useBrowserNotifications(userId);
  return (
    <section
      className="space-y-3 rounded-xl border bg-card p-4"
      aria-label="Cài đặt thông báo trình duyệt"
    >
      <h2 className="font-semibold">Thông báo trình duyệt</h2>
      <p className="text-sm text-muted-foreground">
        Áp dụng cho tài khoản này trên trình duyệt hiện tại, khi còn mở tab ứng
        dụng. Máy ngủ hoặc tab bị đình chỉ có thể làm chậm thông báo.
      </p>
      <p role="status" className="text-sm">
        {settings.status}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          className="min-h-11"
          variant="outline"
          disabled={settings.busy || !settings.supported}
          onClick={() => void settings.toggle()}
        >
          {settings.enabled
            ? "Tắt thông báo trình duyệt"
            : "Bật thông báo trình duyệt"}
        </Button>
        <Button
          className="min-h-11"
          variant="outline"
          disabled={settings.status !== "Đã bật"}
          onClick={settings.test}
        >
          Gửi thử
        </Button>
      </div>
      {settings.message ? (
        <p role="alert" className="text-sm">
          {settings.message}
        </p>
      ) : null}
    </section>
  );
}
