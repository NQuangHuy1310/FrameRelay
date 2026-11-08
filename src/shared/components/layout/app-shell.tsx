import Link from "next/link";
import { Layers3, LayoutGrid, ArrowUpRight } from "lucide-react";
export function AppShell({ children, account }: { children: React.ReactNode; account?: React.ReactNode }) {
  return <div className="app-shell"><a className="skip-link" href="#main">Đến nội dung chính</a>
    <aside className="sidebar"><Link href="/" className="brand"><Layers3 aria-hidden="true" size={28}/><span>FrameRelay<span className="brand-caption">ANNOTATION + QC</span></span></Link>
    <div className="nav-label">KHÔNG GIAN LÀM VIỆC</div><nav aria-label="Điều hướng chính"><Link href="/" className="nav-item"><LayoutGrid aria-hidden="true" size={18}/>Tổng quan</Link></nav>
    <div className="sidebar-note"><span className="eyebrow">CÙNG MỘT NHỊP</span><p>Từ từng frame đến phản hồi rõ ràng.</p><ArrowUpRight aria-hidden="true" size={22}/></div></aside>
    <div className="workspace"><header className="topbar"><span>Không gian làm việc <span aria-hidden="true">/</span> <strong>FrameRelay local</strong></span><div className="account-slot">{account}</div></header><main id="main" tabIndex={-1}>{children}</main><footer>FrameRelay <span>Annotation & QC collaboration</span></footer></div>
  </div>;
}
