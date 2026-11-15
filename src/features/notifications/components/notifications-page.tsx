"use client";

import { BrowserNotificationSettings } from "./browser-notification-settings";
import { PageHeader } from "@/shared/components/molecules/page-header";
import { PageLayout } from "@/shared/components/templates/page-layout";
import { Button } from "@/shared/components/ui/button";
import { useNotifications } from "../hooks/use-notifications";
import { NotificationFeed } from "./notification-feed";

export function NotificationsPage({ userId }: { userId: string }) {
  const query = useNotifications(userId);
  return (
    <PageLayout
      header={
        <PageHeader
          title="Thông báo của bạn"
          actions={
            <Button
              variant="outline"
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
            >
              Tải lại thông báo
            </Button>
          }
        />
      }
    >
      <BrowserNotificationSettings userId={userId} />
      <section className="flex min-h-0 flex-col overflow-hidden rounded-xl border bg-card">
        <NotificationFeed userId={userId} className="max-h-[65dvh]" />
      </section>
    </PageLayout>
  );
}
