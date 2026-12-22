import Link from "next/link";
import { ArrowRight, CalendarDays, Layers } from "lucide-react";
import type { GroupSummary } from "../schemas";

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Asia/Ho_Chi_Minh",
});

export function GroupCard({ group }: { group: GroupSummary }) {
  return (
    <li className="flex min-w-0 flex-col gap-3.5 rounded-xl border bg-card p-4">
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-muted/40 text-primary">
          <Layers aria-hidden="true" className="size-4" />
        </span>
        <div className="min-w-0 flex-1 space-y-0.5">
          <h3 className="text-base leading-6 font-semibold wrap-anywhere">
            <Link
              href={`/groups/${group.id}`}
              className="rounded-sm hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {group.name}
            </Link>
          </h3>
          <p className="text-xs leading-5 text-muted-foreground wrap-anywhere">
            Người tạo: {group.ownerName}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="mr-1 text-muted-foreground">Vai trò của bạn</span>
        {group.isOwner ? <RoleBadge label="Người tạo" /> : null}
        {group.annotator ? <RoleBadge label="Annotator" /> : null}
        {group.qc ? <RoleBadge label="QC" /> : null}
      </div>
      <GroupCounts group={group} />
      <GroupMembers group={group} />
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays aria-hidden="true" className="size-3.5" />
          Tạo ngày{" "}
          <time dateTime={group.createdAt}>
            {dateFormatter.format(new Date(group.createdAt))}
          </time>
        </span>
        <Link
          href={`/groups/${group.id}`}
          aria-label={`Mở nhóm ${group.name}`}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 font-medium text-primary hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-ring"
        >
          Mở nhóm <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </div>
    </li>
  );
}

function RoleBadge({ label }: { label: string }) {
  return (
    <span className="rounded-md bg-primary/8 px-2 py-0.5 font-medium text-primary">
      {label}
    </span>
  );
}

function GroupCounts({ group }: { group: GroupSummary }) {
  const counts = [
    ["Thành viên", group.memberCount],
    ["Annotator", group.annotatorCount],
    ["QC", group.qcCount],
  ] as const;
  return (
    <dl className="grid grid-cols-3 divide-x rounded-lg border bg-muted/20 py-2.5">
      {counts.map(([label, value]) => (
        <div key={label} className="flex flex-col gap-0.5 px-3">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="text-base leading-5 font-semibold tabular-nums">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function GroupMembers({ group }: { group: GroupSummary }) {
  const names = group.memberPreview.map((member) => member.name).join(", ");
  const remaining = group.memberCount - group.memberPreview.length;
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <div className="flex shrink-0 -space-x-1.5" aria-hidden="true">
        {group.memberPreview.map((member, index) => (
          <span
            key={`${member.name}-${index}`}
            className="flex size-7 items-center justify-center rounded-full border-2 border-card bg-secondary text-[10px] font-semibold text-secondary-foreground"
          >
            {member.name
              .trim()
              .split(/\s+/)
              .slice(-2)
              .map((word) => word[0])
              .join("")
              .toUpperCase()}
          </span>
        ))}
      </div>
      <p className="min-w-0 text-xs leading-5 text-muted-foreground wrap-anywhere">
        {names}
        {remaining > 0 ? ` và ${remaining} thành viên khác` : ""}
      </p>
    </div>
  );
}
