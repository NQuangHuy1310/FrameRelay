"use client";

import { ContentLoading } from "@/shared/components/molecules/content-loading";
import { QueryError } from "@/shared/components/molecules/query-error";
import { HttpError } from "@/shared/lib/http-client";
import { useOverview } from "../hooks/use-overview";
import { OverviewDashboard } from "./overview-dashboard";
import { OverviewPageShell } from "./overview-page-shell";
import { OverviewSignInPrompt } from "./overview-sign-in";

export function OverviewContent({ userId }: { userId: string }) {
  const query = useOverview(userId);
  if (query.isPending) {
    return (
      <OverviewPageShell>
        <ContentLoading label="Đang tải tổng quan…" />
      </OverviewPageShell>
    );
  }
  if (query.error instanceof HttpError && query.error.status === 401) {
    return (
      <OverviewPageShell>
        <OverviewSignInPrompt />
      </OverviewPageShell>
    );
  }
  if (query.isError) {
    return (
      <OverviewPageShell>
        <QueryError
          error={query.error}
          title="Không tải được tổng quan"
          onRetry={() => void query.refetch()}
          retrying={query.isFetching}
        />
      </OverviewPageShell>
    );
  }
  return <OverviewDashboard data={query.data} />;
}
