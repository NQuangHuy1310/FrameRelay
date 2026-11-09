import Link from "next/link";
import {
  ArrowDownToLine,
  MessageSquareText,
  ScanLine,
  UsersRound,
} from "lucide-react";
import { buttonVariants } from "@/shared/components/ui/button";

export function OverviewPage() {
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">KHÔNG GIAN PHỐI HỢP</p>
          <h1>Cùng làm, cùng tiến.</h1>
          <p className="intro">
            Kết nối tiến độ Annotation với phản hồi QC trong một không gian
            chung.
          </p>
        </div>
        <span className="phase-badge">Không gian local</span>
      </div>
      <WelcomePanel />
      <AccountPanel />
      <WorkflowPreview />
    </>
  );
}

function WelcomePanel() {
  return (
    <section className="welcome-panel" aria-labelledby="welcome-title">
      <div className="welcome-copy">
        <span className="eyebrow">CHÀO MỪNG ĐẾN FRAMERELAY</span>
        <h2 id="welcome-title">
          Mỗi frame đều có
          <br />
          một bước tiếp theo.
        </h2>
        <p>
          Khai báo phần việc đã hoàn thành, chuyển đến QC và theo dõi phản hồi
          theo Track ID × Frame.
        </p>
        <a data-slot="button" className={buttonVariants()} href="#workflow">
          Tìm hiểu quy trình <ArrowDownToLine aria-hidden="true" />
        </a>
      </div>
      <div className="frame-art" aria-hidden="true">
        <div className="frame-outline">
          <ScanLine size={78} strokeWidth={1} />
          <span>FRAME / RELAY</span>
        </div>
        <span className="art-tag">ANNOTATE → REVIEW → REFINE</span>
      </div>
    </section>
  );
}

function AccountPanel() {
  return (
    <section className="empty-panel" aria-labelledby="empty-title">
      <div className="empty-icon">
        <UsersRound aria-hidden="true" size={26} />
      </div>
      <div>
        <h2 id="empty-title">Bắt đầu cộng tác</h2>
        <p>Đăng nhập để tạo nhóm hoặc mở không gian bạn đã tham gia.</p>
        <Link className="record-link" href="/groups">
          Mở nhóm của bạn
        </Link>
      </div>
    </section>
  );
}

const workflowSteps = [
  {
    icon: ArrowDownToLine,
    title: "Gửi phần việc đến QC",
    text: "Annotator khai báo Track và khoảng frame, gửi tới QC được gán.",
  },
  {
    icon: ScanLine,
    title: "Kiểm tra từng frame",
    text: "QC ghi nhận nhiều mã lỗi trên từng ô Track ID × Frame.",
  },
  {
    icon: MessageSquareText,
    title: "Phản hồi và cập nhật",
    text: "Gửi feedback, sửa nhãn tại công cụ bên ngoài rồi cập nhật trạng thái.",
  },
];

function WorkflowPreview() {
  return (
    <section id="workflow" aria-labelledby="workflow-title">
      <div className="section-heading">
        <h2 id="workflow-title">Một vòng phối hợp rõ ràng</h2>
        <span>Quy trình dự kiến</span>
      </div>
      <div className="workflow-grid">
        {workflowSteps.map(({ icon: Icon, title, text }, index) => (
          <article className="workflow-card" key={title}>
            <div className="step-row">
              <Icon aria-hidden="true" size={22} />
              <span>0{index + 1}</span>
            </div>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
