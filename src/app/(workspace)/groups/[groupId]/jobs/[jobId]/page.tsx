import { resolveJobWorkTarget } from "@/app/job-work-target";
import { Suspense } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { getSession } from "@/features/auth/server/session";
import { getJobAccess } from "@/features/jobs/server/access";
import { RequestError } from "@/shared/server/errors";
import { PageLoading } from "@/shared/components/templates/page-loading";
import { JobWorkspace } from "@/features/jobs/components/workspace/job-workspace";

async function Content({
  params,
  searchParams,
}: PageProps<"/groups/[groupId]/jobs/[jobId]">) {
  if (!(await getSession(await headers()))) redirect("/login");
  const ids = z
    .object({ groupId: z.uuid(), jobId: z.uuid() })
    .safeParse(await params);
  if (!ids.success) notFound();
  let access;
  try {
    access = await getJobAccess(await headers(), ids.data.jobId);
  } catch (error) {
    if (error instanceof RequestError && [403, 404].includes(error.status))
      notFound();
    throw error;
  }
  if (access.job.groupId !== ids.data.groupId) notFound();
  const target = await resolveJobWorkTarget(
    await headers(),
    ids.data.jobId,
    await searchParams,
  );
  return (
    <JobWorkspace
      key={`${ids.data.jobId}:${JSON.stringify(target)}`}
      jobId={ids.data.jobId}
      target={target}
    />
  );
}

export default function Page(
  props: PageProps<"/groups/[groupId]/jobs/[jobId]">,
) {
  return (
    <Suspense fallback={<PageLoading label="Đang tải Job…" />}>
      <Content {...props} />
    </Suspense>
  );
}
