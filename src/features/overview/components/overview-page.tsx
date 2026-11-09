import { OverviewDashboard } from "./overview-dashboard";

export function OverviewPage() {
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">KHÔNG GIAN PHỐI HỢP</p>
          <h1>Tổng quan không gian làm việc</h1>
          <p className="intro">Theo dõi con người, công việc và các lượt gửi QC tại một nơi.</p>
        </div>
      </div>
      <OverviewDashboard />
    </>
  );
}
