import { PageLoading } from "@/shared/components/templates/page-loading";
import { Suspense } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { getSession } from "@/features/auth/server/session";
import { JobWorkspace } from "./workspace";

async function Content({ params }: PageProps<"/jobs/[jobId]">) {
  if (!(await getSession(await headers()))) redirect("/login");
  const id = z.uuid().safeParse((await params).jobId);
  if (!id.success) notFound();
  return <JobWorkspace jobId={id.data} />;
}

export default function Page(props: PageProps<"/jobs/[jobId]">) {
  return (
    <Suspense fallback={<PageLoading label="Đang tải Job…" />}>
      <Content {...props} />
    </Suspense>
  );
}
