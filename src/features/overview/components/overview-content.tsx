"use client";

import Link from "next/link";
import { ContentLoading } from "@/shared/components/molecules/content-loading";
import { QueryError } from "@/shared/components/molecules/query-error";
import { HttpError } from "@/shared/lib/http-client";
import { useOverview } from "../hooks/use-overview";
import { OverviewDashboard } from "./overview-dashboard";

export function OverviewContent({ userId }: { userId: string }) {
  const query = useOverview(userId);
  if (query.isPending) return <ContentLoading label="Đang tải tổng quan…" />;
  if (query.error instanceof HttpError && query.error.status === 401) {
    return (
      <p className="p-6 text-sm text-muted-foreground">
        <Link href="/login" className="font-semibold text-primary underline">
          Đăng nhập
        </Link>{" "}
        để xem tổng quan các nhóm và công việc của bạn.
      </p>
    );
  }
  if (query.isError) {
    return (
      <QueryError
        error={query.error}
        title="Không tải được tổng quan"
        onRetry={() => void query.refetch()}
        retrying={query.isFetching}
      />
    );
  }
  return <OverviewDashboard data={query.data} />;
}
