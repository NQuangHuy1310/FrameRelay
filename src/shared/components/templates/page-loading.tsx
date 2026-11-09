import {
  ContentLoading,
  LoadingPlaceholder,
} from "@/shared/components/molecules/content-loading";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { PageLayout } from "./page-layout";

export function PageLoading({
  label = "Đang tải không gian làm việc…",
  variant = "workspace",
  hideLabel = false,
}: {
  label?: string;
  variant?: "workspace" | "form";
  hideLabel?: boolean;
}) {
  if (variant === "form") {
    return (
      <div className="form-panel password-panel">
        <LoadingHeading />
        <ContentLoading hideLabel={hideLabel} label={label} variant="form" />
      </div>
    );
  }

  return (
    <PageLayout header={<LoadingHeading />}>
      <div className="content-columns">
        <div className="form-panel">
          <Skeleton aria-hidden="true" className="mb-2 h-5 w-36 bg-primary/8" />
          <ContentLoading hideLabel={hideLabel} label={label} />
        </div>
        <div aria-hidden="true" className="form-panel space-y-7">
          <Skeleton className="h-5 w-28 bg-primary/8" />
          <LoadingPlaceholder variant="form" />
        </div>
      </div>
    </PageLayout>
  );
}

function LoadingHeading() {
  return (
    <div aria-hidden="true" className="space-y-2">
      <Skeleton className="h-8 w-3/4 max-w-80 bg-primary/8" />
      <Skeleton className="h-5 w-full max-w-md" />
    </div>
  );
}
