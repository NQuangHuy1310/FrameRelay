import Link from "next/link";
import { LogIn } from "lucide-react";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/shared/components/ui/empty";

export function OverviewSignInPrompt() {
  return (
    <Empty className="rounded-xl border border-dashed border-border bg-card px-6 py-12">
      <EmptyHeader>
        <EmptyMedia variant="icon" className="size-10 rounded-xl bg-muted">
          <LogIn aria-hidden="true" className="size-5 text-primary" />
        </EmptyMedia>
        <EmptyTitle className="text-base font-semibold">
          Xem tổng quan công việc của bạn
        </EmptyTitle>
        <EmptyDescription>
          Đăng nhập để theo dõi nhóm, số lượng Job và trạng thái các lượt gửi QC
          theo quyền truy cập của bạn.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Đăng nhập
        </Link>
      </EmptyContent>
    </Empty>
  );
}
