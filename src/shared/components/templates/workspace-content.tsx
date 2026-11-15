import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

export function WorkspaceContent({
  children,
  mode = "document",
}: {
  children: ReactNode;
  mode?: "document" | "workspace";
}) {
  const workspace = mode === "workspace";
  return (
    <div
      data-content-mode={mode}
      className={cn(
        "workspace-content flex min-h-0 min-w-0 flex-1 flex-col",
        workspace ? "overflow-hidden" : "overflow-auto",
      )}
    >
      <main
        id="main"
        tabIndex={-1}
        className={cn(
          "mx-auto w-full min-w-0 flex-1 outline-none",
          workspace
            ? "flex min-h-0 flex-col overflow-hidden px-3 py-5 min-[761px]:p-6"
            : "max-w-[1380px] px-5 py-7 min-[761px]:px-6 min-[761px]:py-8 min-[1051px]:px-11 min-[1051px]:pt-[42px] min-[1051px]:pb-14",
        )}
      >
        {children}
      </main>
    </div>
  );
}
