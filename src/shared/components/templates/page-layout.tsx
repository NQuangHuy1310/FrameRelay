import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

export function PageLayout({
  header,
  children,
  className,
}: {
  header: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0 space-y-6", className)}>
      {header}
      {children}
    </div>
  );
}
