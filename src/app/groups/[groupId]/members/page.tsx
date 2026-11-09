import { Suspense } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/features/auth/server/session";
import { groupIdSchema } from "@/features/groups/schemas";
import { PageLoading } from "@/shared/components/templates/page-loading";

async function Content({ params }: PageProps<"/groups/[groupId]/members">) {
  if (!(await getSession(await headers()))) redirect("/login");
  const id = groupIdSchema.safeParse((await params).groupId);
  if (!id.success) notFound();
  return redirect(`/groups/${id.data}`);
}

export default function Page(props: PageProps<"/groups/[groupId]/members">) {
  return (
    <Suspense fallback={<PageLoading label="Đang tải thành viên…" />}>
      <Content {...props} />
    </Suspense>
  );
}
