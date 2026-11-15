"use client";

import { useState, type ReactNode } from "react";
import { ThemeSwitcher } from "@/shared/components/molecules/theme-switcher";
import { PageHeader } from "@/shared/components/molecules/page-header";
import { PageLayout } from "@/shared/components/templates/page-layout";
import { JOBS, matchesMode, type QueueMode, type PreviewJob } from "./fixture";
import { QueueJobCard } from "./job-card";
import { QueueFilters, QueueModes, ViewerControl } from "./queue-controls";

export function WorkQueuePrototypePage() {
  const [viewer, setViewer] = useState("Linh");
  const [mode, setMode] = useState<QueueMode>("action");
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("");
  const jobs = JOBS.filter(
    (job) =>
      (!group || job.group === group) &&
      `${job.name} ${job.task} ${job.group}`
        .toLocaleLowerCase("vi")
        .includes(search.toLocaleLowerCase("vi")),
  );
  const visible = jobs
    .filter((job) => matchesMode(job, viewer, mode))
    .toSorted((a, b) => a.order - b.order);
  function changeViewer(value: string) {
    setViewer(value);
    setMode("action");
    setSearch("");
    setGroup("");
  }
  return (
    <PreviewFrame>
      <ViewerControl viewer={viewer} onChange={changeViewer} />
      <QueueFilters
        search={search}
        group={group}
        onSearch={setSearch}
        onGroup={setGroup}
      />
      <QueueModes viewer={viewer} mode={mode} jobs={jobs} onChange={setMode} />
      <QueueResults visible={visible} mode={mode} viewer={viewer} />
    </PreviewFrame>
  );
}

function QueueResults({
  visible,
  mode,
  viewer,
}: {
  visible: PreviewJob[];
  mode: QueueMode;
  viewer: string;
}) {
  return (
    <>
      <div className="flex flex-wrap justify-between gap-2 text-sm text-muted-foreground">
        <p role="status">
          {visible.length} Job{mode === "sent" ? " đã gửi" : " cần hành động"}
        </p>
        <p>Ưu tiên gửi lâu nhất · số đếm theo Job</p>
      </div>
      <div className="space-y-4">
        {visible.map((job) => (
          <QueueJobCard
            key={`${viewer}-${mode}-${job.id}`}
            job={job}
            viewer={viewer}
          />
        ))}
        {visible.length === 0 ? (
          <p className="rounded-xl border bg-card p-8 text-center text-muted-foreground">
            Không có Job phù hợp. Owner không thuộc cặp xem toàn bộ qua
            Groups/Overview.
          </p>
        ) : null}
      </div>
    </>
  );
}

function PreviewFrame({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto min-h-dvh max-w-6xl p-4 sm:p-8">
      <PageLayout
        header={
          <PageHeader
            title="Công việc của tôi"
            description="Việc cần xử lý theo Job; mở lịch sử để xem từng lượt gửi."
            actions={<ThemeSwitcher />}
          />
        }
      >
        <aside
          className="space-y-2 rounded-xl border border-dashed bg-muted/50 p-4 text-sm"
          aria-label="Thông tin bản mẫu"
        >
          <p className="font-semibold">Bản mẫu M42 · dữ liệu minh họa</p>
          <p>
            Mọi số liệu và tài khoản ở đây là fixture. Không kết nối dữ liệu
            thật, không gửi thông báo trình duyệt. Đọc thông báo không làm hoàn
            thành công việc.
          </p>
        </aside>
        {children}
        <p className="text-sm text-muted-foreground">
          Hết việc không tự accepted lượt gửi. Lịch sử vẫn giữ nguyên; fixed chờ
          QC xác nhận, verified không còn trong Cần sửa.
        </p>
      </PageLayout>
    </main>
  );
}
