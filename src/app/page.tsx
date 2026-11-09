import { PageLoading } from "@/shared/components/templates/page-loading";
import { Suspense } from "react";
import { headers } from "next/headers";
import { getSession } from "@/features/auth/server/session";
import { OverviewPage } from "@/features/overview/components/overview-page";
import { GroupsPage } from "@/features/groups/components/groups-page";

async function HomeContent() {
  const session = await getSession(await headers());
  return session ? <GroupsPage /> : <OverviewPage />;
}

export default function Home() {
  return (
    <Suspense fallback={<PageLoading label="Đang tải không gian làm việc…" />}>
      <HomeContent />
    </Suspense>
  );
}
