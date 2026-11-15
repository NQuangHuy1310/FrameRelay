"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { WorkspaceContent } from "@/shared/components/templates/workspace-content";

export function RouteWorkspaceContent({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isJob = /^\/groups\/[^/]+\/jobs\/[^/]+\/?$/.test(pathname);
  return (
    <WorkspaceContent mode={isJob ? "workspace" : "document"}>
      {children}
    </WorkspaceContent>
  );
}
