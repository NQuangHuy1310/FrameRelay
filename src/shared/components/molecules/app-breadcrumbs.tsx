import { Fragment } from "react";
import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/ui/breadcrumb";

export type AppBreadcrumbItem = { label: string; href?: string };

export function AppBreadcrumbs({ items }: { items: AppBreadcrumbItem[] }) {
  return (
    <Breadcrumb aria-label="Đường dẫn trang" className="min-w-0 flex-1">
      <BreadcrumbList className="gap-x-2 gap-y-0">
        {items.map((item, index) => (
          <Fragment key={`${item.href ?? "current"}-${index}`}>
            {index > 0 ? <BreadcrumbSeparator /> : null}
            <BreadcrumbItem className="min-w-0 max-w-full">
              {item.href ? (
                <BreadcrumbLink
                  render={<Link href={item.href} />}
                  className="inline-flex min-h-11 min-w-0 items-center py-2"
                >
                  <span className="wrap-anywhere">{item.label}</span>
                </BreadcrumbLink>
              ) : (
                <BreadcrumbPage className="py-2 wrap-anywhere">
                  {item.label}
                </BreadcrumbPage>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
