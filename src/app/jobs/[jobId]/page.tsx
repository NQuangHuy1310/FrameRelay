import { Suspense } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { getSession } from "@/features/auth/server/session";
import { JobPage } from "@/features/jobs/components/job-page";

async function Content({ params }: PageProps<"/jobs/[jobId]">) {
  if (!await getSession(await headers())) redirect("/login");
  const id = z.uuid().safeParse((await params).jobId);
  if (!id.success) notFound();
  return <JobPage jobId={id.data} />;
}

export default function Page(props: PageProps<"/jobs/[jobId]">) {
  return <Suspense fallback={<p role="status">Đang tải Job…</p>}><Content {...props} /></Suspense>;
}
