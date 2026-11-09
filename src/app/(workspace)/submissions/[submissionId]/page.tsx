import { PageLoading } from "@/shared/components/templates/page-loading";
import { Suspense } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { getSession } from "@/features/auth/server/session";
import { SubmissionPage } from "@/features/submissions/components/submission-page";

async function Content({ params }: PageProps<"/submissions/[submissionId]">) {
  if (!(await getSession(await headers()))) redirect("/login");
  const id = z.uuid().safeParse((await params).submissionId);
  if (!id.success) notFound();
  return <SubmissionPage submissionId={id.data} />;
}
export default function Page(props: PageProps<"/submissions/[submissionId]">) {
  return (
    <Suspense fallback={<PageLoading label="Đang tải lượt gửi…" />}>
      <Content {...props} />
    </Suspense>
  );
}
