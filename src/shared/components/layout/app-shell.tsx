import Link from "next/link";
import { Layers3 } from "lucide-react";
import { ThemeSwitcher } from "@/shared/components/molecules/theme-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
} from "@/shared/components/ui/sidebar";

function AppSidebar({ account }: { account?: React.ReactNode }) {
  return (
    <Sidebar className="app-sidebar">
      <SidebarHeader>
        <Link href="/" className="brand">
          <Layers3 aria-hidden="true" size={24} />
          <span>
            FrameRelay<span className="brand-caption">ANNOTATION + QC</span>
          </span>
        </Link>
        <SidebarTrigger
          className="sidebar-close md:hidden"
          aria-label="Đóng điều hướng"
        />
      </SidebarHeader>
      <SidebarContent>{account}</SidebarContent>
    </Sidebar>
  );
}

export function AppShell({
  children,
  account,
  breadcrumb,
}: {
  children: React.ReactNode;
  account?: React.ReactNode;
  breadcrumb?: React.ReactNode;
}) {
  return (
    <SidebarProvider
      className="app-shell"
      style={
        { "--sidebar-width": "var(--app-sidebar-width)" } as React.CSSProperties
      }
    >
      <a className="skip-link" href="#main">
        Đến nội dung chính
      </a>
      <AppSidebar account={account} />
      <div className="workspace">
        <header className="topbar">
          <div className="workspace-heading">
            <SidebarTrigger aria-label="Bật/tắt điều hướng" />
            {breadcrumb}
          </div>
          <ThemeSwitcher />
        </header>
        <div className="workspace-content">
          <main id="main" tabIndex={-1}>
            {children}
          </main>
        </div>
        <footer>
          FrameRelay <span>Annotation & QC collaboration</span>
        </footer>
      </div>
    </SidebarProvider>
  );
}
