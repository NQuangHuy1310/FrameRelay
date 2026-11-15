import { PageLoading } from "@/shared/components/templates/page-loading";
import { Suspense } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/features/auth/server/session";
import { z } from "zod";
import { getJobAccess } from "@/features/jobs/server/access";
import { RequestError } from "@/shared/server/errors";
import { WorkQueueHistory } from "@/features/submissions/components/work-queue-history";
import { InboxPage } from "@/features/submissions/components/inbox-page";

async function Content({ searchParams }: PageProps<"/inbox">) {
  const session = await getSession(await headers());
  if (!session) redirect("/login");
  const query = await searchParams;
  if (query.history === "1") {
    const id = z.uuid().safeParse(query.jobId);
    if (!id.success) notFound();
    let access;
    try {
      access = await getJobAccess(await headers(), id.data);
    } catch (error) {
      if (error instanceof RequestError && [403, 404].includes(error.status))
        notFound();
      throw error;
    }
    return <WorkQueueHistory userId={session.user.id} job={access.job} />;
  }
  return <InboxPage userId={session.user.id} />;
}
export default function Page(props: PageProps<"/inbox">) {
  return (
    <Suspense fallback={<PageLoading label="Đang kiểm tra phiên đăng nhập…" />}>
      <Content {...props} />
    </Suspense>
  );
}
