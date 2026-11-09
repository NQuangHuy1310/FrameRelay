import { PageLoading } from "@/shared/components/templates/page-loading";
import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSession } from "@/features/auth/server/session";
import { GroupWorkspace } from "./workspace";
import { groupIdSchema } from "@/features/groups/schemas";
import { notFound } from "next/navigation";

async function Content({ params }: PageProps<"/groups/[groupId]">) {
  if (!(await getSession(await headers()))) redirect("/login");
  const id = groupIdSchema.safeParse((await params).groupId);
  if (!id.success) notFound();
  return <GroupWorkspace groupId={id.data} />;
}

export default function Page(props: PageProps<"/groups/[groupId]">) {
  return (
    <Suspense fallback={<PageLoading label="Đang tải nhóm…" />}>
      <Content {...props} />
    </Suspense>
  );
}
