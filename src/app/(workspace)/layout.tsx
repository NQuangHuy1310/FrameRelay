import { SessionNotifications } from "../session-notifications";
import { Suspense } from "react";
import { SessionNavigation } from "../session-navigation";
import { RouteBreadcrumbs } from "../route-breadcrumbs";
import { SidebarSkeleton } from "@/shared/components/layout/sidebar-skeleton";
import { AppShell } from "@/shared/components/layout/app-shell";

export default function WorkspaceLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <AppShell
      actions={
        <Suspense fallback={null}>
          <SessionNotifications />
        </Suspense>
      }
      breadcrumb={
        <Suspense fallback={null}>
          <RouteBreadcrumbs />
        </Suspense>
      }
      account={
        <Suspense fallback={<SidebarSkeleton />}>
          <SessionNavigation />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}
