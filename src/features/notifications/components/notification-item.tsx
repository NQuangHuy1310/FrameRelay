import Link from "next/link";
import { Check, LoaderCircle } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import type { NotificationListItem } from "../schemas";

type ItemProps = {
  item: NotificationListItem;
  pending: boolean;
  onRead: (id: string) => void;
  onNavigate?: () => void;
};

export function NotificationItem({
  item,
  pending,
  onRead,
  onNavigate,
}: ItemProps) {
  const unread = !item.readAt;
  return (
    <li
      className={cn(
        "flex items-start gap-3 px-4 py-4 transition-colors hover:bg-muted/60",
        unread && "bg-primary/[0.04]",
      )}
    >
      <Link
        href={`/groups/${item.groupId}/jobs/${item.jobId}?submission=${item.payload.submissionId}`}
        onClick={() => {
          if (!item.readAt) onRead(item.id);
          onNavigate?.();
        }}
        className="min-w-0 flex-1 space-y-2 rounded-sm outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
      >
        <NotificationContent item={item} />
        <NotificationMetadata item={item} />
      </Link>
      <NotificationReadAction item={item} pending={pending} onRead={onRead} />
    </li>
  );
}

function NotificationContent({ item }: { item: NotificationListItem }) {
  const context = item.context;
  const actor =
    item.kind === "submission.ready" ? context?.annotatorName : context?.qcName;
  const action =
    item.kind === "submission.ready"
      ? "vừa gửi phần cần QC trong"
      : "vừa gửi phản hồi QC cho";
  return (
    <div className="space-y-1.5 break-words">
      <p
        className={cn(
          "text-sm leading-relaxed text-foreground",
          !item.readAt && "font-semibold",
        )}
      >
        {actor ?? "Người phụ trách"} {action} {context?.jobName ?? "Job"}
      </p>
      {context ? (
        <>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Task: {context.taskName} · Nhóm: {context.groupName}
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Annotator:{" "}
            <span className="text-foreground">{context.annotatorName}</span> ·
            QC: <span className="text-foreground">{context.qcName}</span>
          </p>
        </>
      ) : (
        <p className="text-xs text-muted-foreground">
          Thông tin Job hiện không khả dụng.
        </p>
      )}
    </div>
  );
}

function NotificationReadAction({
  item,
  pending,
  onRead,
}: Pick<ItemProps, "item" | "pending" | "onRead">) {
  if (item.readAt)
    return (
      <Check
        aria-hidden="true"
        className="mx-2.5 mt-2.5 size-4 shrink-0 text-muted-foreground/50 pointer-coarse:mx-3.5"
      />
    );
  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-9 shrink-0 text-muted-foreground hover:text-primary pointer-coarse:size-11"
      aria-label="Đánh dấu đã đọc"
      title="Đánh dấu đã đọc"
      disabled={pending}
      onClick={() => onRead(item.id)}
    >
      {pending ? (
        <LoaderCircle
          aria-hidden="true"
          className="size-4 animate-spin motion-reduce:animate-none"
        />
      ) : (
        <Check aria-hidden="true" className="size-4" />
      )}
    </Button>
  );
}

function NotificationMetadata({ item }: { item: NotificationListItem }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
      {!item.readAt ? (
        <span className="inline-flex items-center gap-1.5 text-primary">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-primary"
          />
          Chưa đọc
        </span>
      ) : (
        <span>Đã đọc</span>
      )}
      <time dateTime={item.createdAt}>
        {new Date(item.createdAt).toLocaleString("vi-VN")}
      </time>
    </div>
  );
}
