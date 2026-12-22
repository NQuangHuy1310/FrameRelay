import { Suspense } from "react";
import { headers } from "next/headers";
import { getSession } from "@/features/auth/server/session";
import { ContentLoading } from "@/shared/components/molecules/content-loading";
import { OverviewContent } from "./overview-content";
import { OverviewPageShell } from "./overview-page-shell";
import { OverviewSignInPrompt } from "./overview-sign-in";

export function OverviewPage() {
  return (
    <Suspense
      fallback={
        <OverviewPageShell>
          <ContentLoading label="Đang tải tổng quan…" />
        </OverviewPageShell>
      }
    >
      <OverviewSession />
    </Suspense>
  );
}

async function OverviewSession() {
  const session = await getSession(await headers());
  if (!session) {
    return (
      <OverviewPageShell>
        <OverviewSignInPrompt />
      </OverviewPageShell>
    );
  }
  return <OverviewContent userId={session.user.id} />;
}
