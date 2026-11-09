import { Suspense } from "react";
import { SessionNavigation } from "./session-navigation";
import { RouteBreadcrumbs } from "./route-breadcrumbs";
import { SidebarSkeleton } from "@/shared/components/layout/sidebar-skeleton";
import type { Metadata } from "next";
import "@fontsource/be-vietnam-pro/latin-400.css";
import "@fontsource/be-vietnam-pro/vietnamese-400.css";
import "@fontsource/be-vietnam-pro/latin-600.css";
import "@fontsource/be-vietnam-pro/vietnamese-600.css";
import "./globals.css";
import { Providers } from "@/shared/providers/query-provider";
import { AppShell } from "@/shared/components/layout/app-shell";
export const metadata: Metadata = {
  title: "FrameRelay · Không gian làm việc",
  description: "Không gian phối hợp Annotation và QC.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body>
        <Providers>
          <AppShell
            breadcrumb={
              <Suspense fallback={null}>
                <RouteBreadcrumbs />
              </Suspense>
            }
            account={
              <Suspense fallback={<SidebarSkeleton />}>
                <SessionNavigation />
              </Suspense>
            }
          >
            {children}
          </AppShell>
        </Providers>
      </body>
    </html>
  );
}
