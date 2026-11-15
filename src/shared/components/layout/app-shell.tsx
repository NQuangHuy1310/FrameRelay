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

function AppSidebar({ navigation }: { navigation?: React.ReactNode }) {
  return (
    <Sidebar className="app-sidebar [&_[data-slot=sidebar-inner]]:bg-card">
      <SidebarHeader className="relative flex-row items-center justify-between px-4 pt-5 pb-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-lg font-semibold tracking-[-1px] text-primary"
        >
          <Layers3 aria-hidden="true" size={24} />
          <span>
            FrameRelay
            <span className="mt-px block text-[8px] tracking-[1.5px] text-muted-foreground">
              ANNOTATION + QC
            </span>
          </span>
        </Link>
        <SidebarTrigger
          className="size-11 shrink-0 self-center p-0! md:hidden"
          aria-label="Đóng điều hướng"
        />
      </SidebarHeader>
      <SidebarContent>{navigation}</SidebarContent>
    </Sidebar>
  );
}

function AppTopbar({
  account,
  breadcrumb,
  actions,
}: {
  account?: React.ReactNode;
  breadcrumb?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <header className="topbar flex min-h-14 flex-wrap shrink-0 items-center justify-between gap-4 border-b bg-card px-4 py-1.5 text-[11px] text-muted-foreground min-[761px]:px-6 min-[761px]:text-xs">
      <div className="flex min-w-[min(100%,10rem)] flex-1 items-center gap-3">
        <SidebarTrigger
          className="size-11 shrink-0 self-start p-0!"
          aria-label="Bật/tắt điều hướng"
        />
        {breadcrumb}
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-1">
        {actions}
        <ThemeSwitcher />
        {account}
      </div>
    </header>
  );
}

export function AppShell({
  children,
  navigation,
  account,
  breadcrumb,
  actions,
}: {
  children: React.ReactNode;
  navigation?: React.ReactNode;
  account?: React.ReactNode;
  breadcrumb?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <SidebarProvider className="app-shell h-dvh min-h-0 overflow-hidden [--sidebar-width:220px]! min-[1051px]:[--sidebar-width:232px]!">
      <a
        className="fixed -top-25 left-4 z-50 bg-card p-3 focus-visible:top-4"
        href="#main"
      >
        Đến nội dung chính
      </a>
      <AppSidebar navigation={navigation} />
      <div className="workspace flex min-h-0 min-w-0 flex-1 flex-col">
        <AppTopbar
          breadcrumb={breadcrumb}
          actions={actions}
          account={account}
        />
        {children}
        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t px-5 py-3 text-xs leading-relaxed text-muted-foreground min-[761px]:px-6 min-[1051px]:px-11">
          <p>
            <span className="font-semibold text-foreground">FrameRelay</span>
            <span className="ml-2">
              Cộng tác nhịp nhàng, nâng chất lượng từng frame.
            </span>
          </p>
          <p>
            Được tạo bởi{" "}
            <span className="font-medium text-foreground">
              Nguyễn Quang Huy
            </span>
          </p>
        </footer>
      </div>
    </SidebarProvider>
  );
}
