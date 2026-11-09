import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

type SplitLayoutProps = {
  introduction: ReactNode;
  children: ReactNode;
  className?: string;
};

export function SplitLayout({
  introduction,
  children,
  className,
}: SplitLayoutProps) {
  return (
    <main
      className={cn(
        "m-0! grid min-h-dvh w-full max-w-none! grid-cols-1 p-0! min-[901px]:grid-cols-2",
        className,
      )}
    >
      {introduction}
      <div className="flex min-w-0 flex-col">{children}</div>
    </main>
  );
}
