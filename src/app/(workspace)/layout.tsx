import { SessionNotifications } from "../session-notifications";
import { Suspense } from "react";
import { SessionAccount } from "../session-account";
import { SessionNavigation } from "../session-navigation";
import { RouteBreadcrumbs } from "../route-breadcrumbs";
import { SidebarSkeleton } from "@/shared/components/layout/sidebar-skeleton";
import { AppShell } from "@/shared/components/layout/app-shell";
import { RouteWorkspaceContent } from "../workspace-content";
import { WorkspaceContent } from "@/shared/components/templates/workspace-content";
import { PageLoading } from "@/shared/components/templates/page-loading";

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
        <Suspense fallback={null}>
          <SessionAccount />
        </Suspense>
      }
      navigation={
        <Suspense fallback={<SidebarSkeleton />}>
          <SessionNavigation />
        </Suspense>
      }
    >
      <Suspense
        fallback={
          <WorkspaceContent>
            <PageLoading />
          </WorkspaceContent>
        }
      >
        <RouteWorkspaceContent>{children}</RouteWorkspaceContent>
      </Suspense>
    </AppShell>
  );
}
