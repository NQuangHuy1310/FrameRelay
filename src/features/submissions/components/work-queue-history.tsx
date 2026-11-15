import Link from "next/link";
import { PageHeader } from "@/shared/components/molecules/page-header";
import { PageLayout } from "@/shared/components/templates/page-layout";
import { WorkJobHistory } from "./work-job-card";

export function WorkQueueHistory({
  userId,
  job,
}: {
  userId: string;
  job: { id: string; groupId: string; name: string };
}) {
  return (
    <PageLayout
      header={
        <PageHeader title="Các lượt gửi của Job" description={job.name} />
      }
    >
      <div className="flex flex-wrap gap-4 text-sm">
        <Link
          className="text-primary underline underline-offset-4"
          href={`/groups/${job.groupId}/jobs/${job.id}`}
        >
          Mở Matrix Job
        </Link>
        <Link
          className="text-primary underline underline-offset-4"
          href="/inbox"
        >
          Mọi công việc
        </Link>
      </div>
      <section className="rounded-xl border bg-card p-4">
        <WorkJobHistory jobId={job.id} userId={userId} />
      </section>
    </PageLayout>
  );
}
