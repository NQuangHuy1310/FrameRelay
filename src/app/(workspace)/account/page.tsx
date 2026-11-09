import { PageLoading } from "@/shared/components/templates/page-loading";
import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSession } from "@/features/auth/server/session";
import { AccountPage as AccountContent } from "@/features/auth/components/account-page";

type AccountProps = { searchParams: Promise<{ section?: string | string[] }> };

async function Account({ searchParams }: AccountProps) {
  const session = await getSession(await headers());
  if (!session) redirect("/login");
  const { section } = await searchParams;
  return (
    <AccountContent
      user={{ name: session.user.name, email: session.user.email }}
      passwordOpen={section === "password"}
    />
  );
}

export default function AccountPage({ searchParams }: AccountProps) {
  return (
    <Suspense
      fallback={
        <PageLoading hideLabel label="Đang kiểm tra phiên đăng nhập…" />
      }
    >
      <Account searchParams={searchParams} />
    </Suspense>
  );
}
