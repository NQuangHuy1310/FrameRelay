import { Suspense } from "react";
import { headers } from "next/headers";
import Link from "next/link";
import { getSession } from "@/features/auth/server/session";
import { ContentLoading } from "@/shared/components/molecules/content-loading";

import { PageHeader } from "@/shared/components/molecules/page-header";
import { PageLayout } from "@/shared/components/templates/page-layout";
import { OverviewContent } from "./overview-content";

export function OverviewPage() {
  return (
    <PageLayout
      header={
        <PageHeader
          title="Tổng quan không gian làm việc"
          description="Theo dõi con người, công việc và các lượt gửi QC tại một nơi."
        />
      }
    >
      <Suspense fallback={<ContentLoading label="Đang tải tổng quan…" />}>
        <OverviewSession />
      </Suspense>
    </PageLayout>
  );
}

async function OverviewSession() {
  const session = await getSession(await headers());
  if (!session) {
    return (
      <p className="p-6 text-sm text-muted-foreground">
        <Link href="/login" className="font-semibold text-primary underline">
          Đăng nhập
        </Link>{" "}
        để xem tổng quan các nhóm và công việc của bạn.
      </p>
    );
  }
  return <OverviewContent userId={session.user.id} />;
}
