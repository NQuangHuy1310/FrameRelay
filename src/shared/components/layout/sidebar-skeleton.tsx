import { ContentLoading } from "@/shared/components/molecules/content-loading";

export function SidebarSkeleton() {
  return (
    <ContentLoading compact label="Đang tải điều hướng…" className="flex-1" />
  );
}
