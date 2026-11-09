import type { ReactNode } from "react";
import { ChevronDown, type LucideIcon } from "lucide-react";

type AccountSectionProps = {
  id?: string;
  title: string;
  icon: LucideIcon;
  open?: boolean;
  children: ReactNode;
};

export function AccountSection({
  id,
  title,
  icon: Icon,
  open,
  children,
}: AccountSectionProps) {
  return (
    <details id={id} className="form-panel group p-4!" open={open}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-md focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
        <Icon className="size-5 text-primary" aria-hidden="true" />
        <h2 className="text-lg!">{title}</h2>
        <ChevronDown
          className="ml-auto size-4 shrink-0 group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      {children}
    </details>
  );
}
