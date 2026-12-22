import { Badge } from "@/shared/components/ui/badge";
import type { ActivityEntry } from "../schemas";
import {
  activityActions,
  activityBadgeClasses,
} from "../activity-presentation";

const resolutions: Record<string, string> = {
  none: "Không lỗi",
  open: "Cần sửa",
  fixed: "Đã sửa, chờ QC",
  verified: "QC đã xác nhận sửa",
};

export function JobActivityItem({ entry }: { entry: ActivityEntry }) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-2 py-4 text-sm wrap-anywhere">
      <span className="min-w-0 font-medium">{entry.actorName}</span>
      <Badge
        className={`h-auto max-w-48 justify-self-end whitespace-normal text-right ${activityBadgeClasses[activityActions[entry.action].tone]}`}
      >
        {activityActions[entry.action].label}
      </Badge>
      <div className="col-span-2 min-w-0 space-y-1 sm:col-span-1">
        <ActivityDetails entry={entry} />
      </div>
      <time
        dateTime={entry.createdAt}
        className="col-span-2 text-xs text-muted-foreground tabular-nums sm:col-span-1 sm:col-start-2 sm:row-start-2 sm:text-right"
      >
        {new Date(entry.createdAt).toLocaleString("vi-VN")}
      </time>
    </li>
  );
}

function ActivityDetails({ entry }: { entry: ActivityEntry }) {
  const detail = entry.after;
  const codes = (snapshot: ActivityEntry["after"]) =>
    Array.isArray(snapshot?.errorCodes)
      ? snapshot.errorCodes.join(", ") || "Không lỗi"
      : "Chưa QC";
  const resolution =
    typeof detail?.resolution === "string"
      ? resolutions[detail.resolution]
      : null;
  return (
    <>
      {typeof detail?.trackKey === "string" ? (
        <p>
          ID {detail.trackKey}
          {typeof detail.frame === "number" ? ` · Frame ${detail.frame}` : ""}
        </p>
      ) : null}
      {Array.isArray(detail?.errorCodes) ? (
        <p>
          {codes(entry.before)} → {codes(detail)} · {resolution}
        </p>
      ) : null}
      {typeof detail?.qcBatchSize === "number" ? (
        <p>
          Ngưỡng: {String(entry.before?.qcBatchSize)} → {detail.qcBatchSize} ID
        </p>
      ) : null}
      {entry.action === "track.note.updated" ? (
        <p className="whitespace-pre-wrap wrap-anywhere">
          Ghi chú {detail?.role === "annotator" ? "Annotator" : "QC"}:{" "}
          {String(entry.before?.content || "(trống)")} →{" "}
          {String(detail?.content || "(trống)")}
        </p>
      ) : null}
      {entry.action === "track.presence.updated" ? (
        <p>
          Phạm vi: {formatRanges(entry.before?.ranges)} →{" "}
          {formatRanges(detail?.ranges)}
        </p>
      ) : null}
      {typeof detail?.trackCount === "number" ? (
        <p>{detail.trackCount} ID được gửi tới QC.</p>
      ) : null}
    </>
  );
}

function formatRanges(value: unknown) {
  if (!Array.isArray(value)) return "—";
  return (
    value
      .flatMap((range: unknown) => {
        if (
          !range ||
          typeof range !== "object" ||
          !("start" in range) ||
          !("end" in range)
        )
          return [];
        if (typeof range.start !== "number" || typeof range.end !== "number")
          return [];
        return [
          range.start === range.end
            ? String(range.start)
            : `${range.start}–${range.end}`,
        ];
      })
      .join(", ") || "—"
  );
}
