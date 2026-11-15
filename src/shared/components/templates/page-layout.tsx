import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

export function PageLayout({
  header,
  children,
  className,
  variant = "document",
}: {
  header: ReactNode;
  children: ReactNode;
  className?: string;
  variant?: "document" | "workspace";
}) {
  return (
    <div
      className={cn(
        "min-w-0",
        variant === "workspace"
          ? "flex min-h-0 flex-1 flex-col gap-2 min-[761px]:gap-4 [&>*]:my-0"
          : "space-y-6",
        className,
      )}
    >
      {header}
      {children}
    </div>
  );
}
