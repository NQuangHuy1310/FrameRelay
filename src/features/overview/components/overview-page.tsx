import { PageHeader } from "@/shared/components/molecules/page-header";
import { PageLayout } from "@/shared/components/templates/page-layout";
import { OverviewDashboard } from "./overview-dashboard";

export function OverviewPage() {
  return (
    <PageLayout
      header={
        <PageHeader
          title="Tổng quan không gian làm việc"
          description="Theo dõi con người, công việc và các lượt gửi QC tại một nơi."
        />
      }
    >
      <OverviewDashboard />
    </PageLayout>
  );
}
