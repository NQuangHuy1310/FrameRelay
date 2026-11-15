"use client";

import { useParams, usePathname } from "next/navigation";
import { useGroup } from "@/features/groups/hooks/queries";
import { useJob } from "@/features/jobs/hooks/queries";
import { useSubmission } from "@/features/submissions/hooks/queries";
import {
  AppBreadcrumbs,
  type AppBreadcrumbItem,
} from "@/shared/components/molecules/app-breadcrumbs";

const overview = { label: "Tổng quan", href: "/" };
const groups = { label: "Nhóm của bạn", href: "/groups" };
const pageLabels: Record<string, string> = {
  "/": "Tổng quan",
  "/groups": "Nhóm của bạn",
  "/inbox": "Công việc của tôi",
  "/notifications": "Thông báo",
  "/account": "Tài khoản",
  "/login": "Đăng nhập / Đăng ký",
};

function GroupBreadcrumbs({ id }: { id: string }) {
  const { data } = useGroup(id);
  return (
    <AppBreadcrumbs
      items={[overview, groups, { label: data?.name ?? "Nhóm" }]}
    />
  );
}

function JobBreadcrumbs({ id }: { id: string }) {
  const query = useJob(id);
  if (!query.data)
    return <AppBreadcrumbs items={[overview, groups, { label: "Job" }]} />;
  return <JobBreadcrumbTrail data={query.data} />;
}

function JobBreadcrumbTrail({
  data,
}: {
  data: NonNullable<ReturnType<typeof useJob>["data"]>;
}) {
  const group = useGroup(data.job.groupId);
  return (
    <AppBreadcrumbs
      items={[
        overview,
        groups,
        {
          label: group.data?.name ?? "Nhóm",
          href: `/groups/${data.job.groupId}`,
        },
        {
          label: data.taskName,
          href: `/groups/${data.job.groupId}?task=${data.job.taskId}`,
        },
        { label: data.job.name },
      ]}
    />
  );
}

function SubmissionBreadcrumbs({ id }: { id: string }) {
  const { data } = useSubmission(id);
  const items: AppBreadcrumbItem[] = [overview, groups];
  if (data) {
    items.push(
      { label: "Nhóm", href: `/groups/${data.submission.groupId}` },
      {
        label: data.submission.jobName,
        href: `/groups/${data.submission.groupId}/jobs/${data.submission.jobId}`,
      },
    );
  }
  items.push({ label: "Lượt gửi QC" });
  return <AppBreadcrumbs items={items} />;
}

export function RouteBreadcrumbs() {
  const pathname = usePathname();
  const params = useParams();
  if (typeof params.jobId === "string") {
    return <JobBreadcrumbs id={params.jobId} />;
  }
  if (typeof params.groupId === "string") {
    return <GroupBreadcrumbs id={params.groupId} />;
  }
  if (typeof params.submissionId === "string") {
    return <SubmissionBreadcrumbs id={params.submissionId} />;
  }
  const label = pageLabels[pathname] ?? "Không tìm thấy trang";
  return (
    <AppBreadcrumbs
      items={pathname === "/" ? [{ label }] : [overview, { label }]}
    />
  );
}
