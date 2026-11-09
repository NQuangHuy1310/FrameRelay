import type { ReactNode } from "react";
import { SplitLayout } from "@/shared/components/templates/split-layout";
import { ThemeSwitcher } from "@/shared/components/molecules/theme-switcher";
import { AuthIntroduction } from "./auth-introduction";
import { cn } from "@/shared/lib/utils";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <SplitLayout
      introduction={<AuthIntroduction />}
      className={cn(
        "bg-white text-neutral-900 outline-none dark:bg-neutral-950 dark:text-neutral-50",
        "[--background:var(--color-white)] [--foreground:var(--color-neutral-900)] [--card:var(--color-white)] [--card-foreground:var(--color-neutral-900)]",
        "[--muted:var(--color-neutral-100)] [--muted-foreground:var(--color-neutral-600)] [--border:var(--color-neutral-200)] [--input:var(--color-neutral-300)]",
        "[--primary:var(--foreground)] [--primary-foreground:var(--background)] [--ring:var(--muted-foreground)]",
        "dark:[--background:var(--color-neutral-950)] dark:[--foreground:var(--color-neutral-50)] dark:[--card:var(--color-neutral-950)] dark:[--card-foreground:var(--color-neutral-50)]",
        "dark:[--muted:var(--color-neutral-900)] dark:[--muted-foreground:var(--color-neutral-400)] dark:[--border:var(--color-neutral-800)] dark:[--input:var(--color-neutral-700)]",
      )}
    >
      <div
        data-auth-form-side
        className="flex min-w-0 flex-1 flex-col gap-6 bg-card px-6 pt-5 pb-8 min-[901px]:gap-10 min-[901px]:px-[clamp(24px,4vw,72px)] min-[901px]:pt-8"
      >
        <div className="flex items-center justify-end gap-4">
          <ThemeSwitcher />
        </div>
        <div className="flex flex-1 items-center justify-center pt-2 pb-6 min-[901px]:py-6">
          {children}
        </div>
        <p className="text-center text-xs leading-[1.8] text-muted-foreground">
          Không gian phối hợp Annotation & QC của bạn.
        </p>
      </div>
    </SplitLayout>
  );
}
