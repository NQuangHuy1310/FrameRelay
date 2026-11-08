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
  return <Suspense fallback={<p role="status">Đang tải không gian làm việc…</p>}><HomeContent /></Suspense>;
}
