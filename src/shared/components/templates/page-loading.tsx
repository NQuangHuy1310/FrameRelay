import { ContentLoading } from "@/shared/components/molecules/content-loading";

export function PageLoading({
  label = "Đang tải không gian làm việc…",
  hideLabel = false,
}: {
  label?: string;
  hideLabel?: boolean;
}) {
  return (
    <ContentLoading
      label={label}
      hideLabel={hideLabel}
      className="min-h-[min(55svh,32rem)]"
    />
  );
}
