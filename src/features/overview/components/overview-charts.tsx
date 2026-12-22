"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/shared/components/ui/badge";
import { cn } from "@/shared/lib/utils";
import {
  formatPercent,
  getSubmissionDistribution,
  summarizeGroups,
  type OverviewGroup,
} from "../overview-data";

export function OverviewCharts({ groups }: { groups: OverviewGroup[] }) {
  const totals = summarizeGroups(groups);
  return (
    <div className="grid grid-cols-1 items-stretch gap-6 @min-[860px]:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <JobsByGroupChart groups={groups} totalJobs={totals.jobs} />
      <SubmissionStatusChart
        groups={groups}
        totalSubmissions={totals.submissions}
      />
    </div>
  );
}

function JobsByGroupChart({
  groups,
  totalJobs,
}: {
  groups: OverviewGroup[];
  totalJobs: number;
}) {
  const jobs = [...groups].sort((a, b) => b.jobs - a.jobs);
  const topGroup = jobs[0];
  const chartHeight =
    jobs.length <= 4 ? "h-60" : jobs.length <= 7 ? "h-76" : "h-96";
  return (
    <section
      className="flex h-full min-w-0 flex-col rounded-xl border border-border bg-card p-6 @max-[500px]:p-4.5"
      aria-labelledby="jobs-chart-title"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h2
            id="jobs-chart-title"
            className="m-0 text-base font-semibold tracking-tight"
          >
            Phân bổ job theo nhóm
          </h2>
          <p className="m-0 text-xs text-muted-foreground">
            So sánh khối lượng công việc giữa các nhóm.
          </p>
        </div>
        <Badge variant="secondary" className="h-6 px-2.5 tabular-nums">
          {totalJobs.toLocaleString("vi-VN")} job
        </Badge>
      </div>
      {totalJobs === 0 ? (
        <div className="flex min-h-56 flex-1 items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 px-4 text-center text-sm text-muted-foreground">
          Chưa có Job nào trong phạm vi này.
        </div>
      ) : (
        <div className="flex flex-1 flex-col justify-center">
          <div className={cn("w-full text-xs", chartHeight)}>
            <ResponsiveContainer
              width="100%"
              height="100%"
              minWidth={0}
              initialDimension={{ width: 320, height: 240 }}
            >
              <BarChart
                data={jobs}
                layout="vertical"
                accessibilityLayer
                margin={{ top: 8, right: 36, bottom: 8, left: 4 }}
              >
                <CartesianGrid
                  horizontal={false}
                  stroke="var(--border)"
                  strokeDasharray="3 3"
                />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={128}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                  tickFormatter={truncateGroupName}
                />
                <Tooltip
                  cursor={{ fill: "var(--overview-soft)" }}
                  content={<ChartTooltipValue unit="job" />}
                />
                <Bar
                  dataKey="jobs"
                  name="Job"
                  fill="var(--primary)"
                  radius={[0, 6, 6, 0]}
                  maxBarSize={32}
                  isAnimationActive={false}
                >
                  <LabelList
                    dataKey="jobs"
                    position="right"
                    fill="var(--foreground)"
                    className="text-xs font-medium tabular-nums"
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
      <p className="mt-auto pt-4 text-xs text-muted-foreground">
        {totalJobs === 0
          ? "Tạo Job trong nhóm để bắt đầu theo dõi phân bổ công việc."
          : topGroup && groups.length > 1
            ? `Nhóm có nhiều Job nhất: ${topGroup.name} (${topGroup.jobs.toLocaleString("vi-VN")} job).`
            : `Đang hiển thị số lượng Job của ${topGroup?.name ?? "nhóm đã chọn"}.`}
      </p>
    </section>
  );
}

function SubmissionStatusChart({
  groups,
  totalSubmissions,
}: {
  groups: OverviewGroup[];
  totalSubmissions: number;
}) {
  const distribution = getSubmissionDistribution(groups);
  const pieData =
    totalSubmissions === 0
      ? [{ label: "Chưa có lượt gửi", count: 1, fill: "var(--muted)" }]
      : distribution.map((item) => ({ ...item, fill: item.color }));
  return (
    <section
      className="flex h-full min-w-0 flex-col rounded-xl border border-border bg-card p-6 @max-[500px]:p-4.5"
      aria-labelledby="submissions-chart-title"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h2
            id="submissions-chart-title"
            className="m-0 text-base font-semibold tracking-tight"
          >
            Trạng thái lượt gửi QC
          </h2>
          <p className="m-0 text-xs text-muted-foreground">
            Tỉ lệ lượt gửi theo từng trạng thái xử lý.
          </p>
        </div>
        <Badge variant="secondary" className="h-6 px-2.5 tabular-nums">
          {totalSubmissions.toLocaleString("vi-VN")} lượt
        </Badge>
      </div>
      <div className="relative h-52 w-full text-xs">
        <ResponsiveContainer
          width="100%"
          height="100%"
          minWidth={0}
          initialDimension={{ width: 280, height: 208 }}
        >
          <PieChart accessibilityLayer>
            <Pie
              data={pieData}
              dataKey="count"
              nameKey="label"
              innerRadius="66%"
              outerRadius="90%"
              paddingAngle={totalSubmissions === 0 ? 0 : 3}
              stroke="var(--card)"
              strokeWidth={2}
              isAnimationActive={false}
            />
            {totalSubmissions > 0 ? (
              <Tooltip content={<ChartTooltipValue unit="lượt" />} />
            ) : null}
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <strong className="text-3xl leading-tight font-semibold tracking-tight tabular-nums">
            {totalSubmissions.toLocaleString("vi-VN")}
          </strong>
          <span className="text-xs text-muted-foreground">lượt gửi QC</span>
        </div>
      </div>
      <ul
        className="mt-4 grid list-none gap-2 p-0 text-xs"
        aria-label="Chi tiết trạng thái lượt gửi QC"
      >
        {distribution.map((item) => (
          <li
            key={item.key}
            className="flex items-center justify-between gap-3 rounded-lg bg-muted/40 px-3 py-2"
          >
            <span className="flex min-w-0 items-center gap-2 font-medium text-foreground">
              <span
                aria-hidden="true"
                className={cn("size-2.5 shrink-0 rounded-full", item.dotClass)}
              />
              {item.label}
            </span>
            <strong className="shrink-0 font-semibold tabular-nums">
              {item.count.toLocaleString("vi-VN")}{" "}
              <small className="text-xs font-normal text-muted-foreground">
                ({formatPercent(item.count, totalSubmissions)})
              </small>
            </strong>
          </li>
        ))}
      </ul>
      <p className="mt-auto pt-4 text-xs text-muted-foreground">
        {totalSubmissions === 0
          ? "Chưa có lượt gửi QC trong phạm vi này."
          : "“Đã QC” là lượt đã được chấp nhận; độc lập với kết quả từng ô."}
      </p>
    </section>
  );
}

function ChartTooltipValue({
  active,
  payload,
  label,
  unit,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ name?: string; value?: number | string }>;
  label?: string;
  unit: string;
}) {
  if (!active || !payload?.length) return null;
  const entry = payload[0];
  const heading = label || entry.name;
  const rawValue =
    typeof entry.value === "number" ? entry.value : Number(entry.value ?? 0);
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      {heading ? <div className="font-medium">{heading}</div> : null}
      <div className="mt-0.5 text-muted-foreground tabular-nums">
        {rawValue.toLocaleString("vi-VN")} {unit}
      </div>
    </div>
  );
}

function truncateGroupName(name: string) {
  const trimmed = name.trim();
  return trimmed.length > 18 ? `${trimmed.slice(0, 17)}…` : trimmed;
}
