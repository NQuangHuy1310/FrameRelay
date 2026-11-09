import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
} from "@/shared/components/ui/sidebar";

export function SidebarSkeleton() {
  return (
    <div
      className="sidebar-loading"
      role="status"
      aria-label="Đang tải điều hướng"
    >
      <SidebarGroup aria-hidden="true">
        <Skeleton className="my-4 h-3 w-32" />
        <SidebarGroupContent className="space-y-1">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="flex h-11 items-center gap-3 px-3">
              <Skeleton className="size-4 shrink-0" />
              <Skeleton className="h-3 w-24" />
            </div>
          ))}
        </SidebarGroupContent>
      </SidebarGroup>
      <SidebarFooter className="sidebar-user-footer" aria-hidden="true">
        <div className="flex h-14 items-center gap-3 px-2">
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-2.5 w-20" />
          </div>
        </div>
      </SidebarFooter>
    </div>
  );
}
