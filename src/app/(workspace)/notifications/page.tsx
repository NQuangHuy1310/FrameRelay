import { PageLoading } from "@/shared/components/templates/page-loading";
import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSession } from "@/features/auth/server/session";
import { NotificationsPage } from "@/features/notifications/components/notifications-page";

async function Content() {
  if (!(await getSession(await headers()))) redirect("/login");
  return <NotificationsPage />;
}
export default function Page() {
  return (
    <Suspense fallback={<PageLoading label="Đang kiểm tra phiên đăng nhập…" />}>
      <Content />
    </Suspense>
  );
}
