import { PageLoading } from "@/shared/components/templates/page-loading";
import { Suspense } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { getSession } from "@/features/auth/server/session";
import { getJobAccess } from "@/features/jobs/server/access";
import { RequestError } from "@/shared/server/errors";

async function Content({ params }: PageProps<"/jobs/[jobId]">) {
  if (!(await getSession(await headers()))) redirect("/login");
  const id = z.uuid().safeParse((await params).jobId);
  if (!id.success) notFound();
  let access;
  try {
    access = await getJobAccess(await headers(), id.data);
  } catch (error) {
    if (error instanceof RequestError && [403, 404].includes(error.status))
      notFound();
    throw error;
  }
  return redirect(`/groups/${access.job.groupId}/jobs/${access.job.id}`);
}

export default function Page(props: PageProps<"/jobs/[jobId]">) {
  return (
    <Suspense fallback={<PageLoading label="Đang tải Job…" />}>
      <Content {...props} />
    </Suspense>
  );
}
