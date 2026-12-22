import type { ReactNode } from "react";
import { PageHeader } from "@/shared/components/molecules/page-header";
import { PageLayout } from "@/shared/components/templates/page-layout";

export function OverviewPageShell({
  actions,
  children,
}: {
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <PageLayout
      header={
        <PageHeader
          title="Tổng quan không gian làm việc"
          description="Theo dõi con người, công việc và các lượt gửi QC tại một nơi."
          actions={actions}
        />
      }
    >
      {children}
    </PageLayout>
  );
}
