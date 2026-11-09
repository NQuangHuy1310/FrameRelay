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
import {
  getSubmissionDistribution,
  summarizeGroups,
  type OverviewGroup,
} from "../overview-data";

export function OverviewCharts({ groups }: { groups: OverviewGroup[] }) {
  const distribution = getSubmissionDistribution(groups);
  const submissions = summarizeGroups(groups).submissions;
  const jobs = [...groups].sort((a, b) => b.jobs - a.jobs);
  return (
    <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-6 @max-[850px]:grid-cols-1">
      <section
        className="min-w-0 rounded-[12px] border border-border bg-card p-6 @max-[500px]:p-4.5"
        aria-labelledby="jobs-chart-title"
      >
        <div className="mb-5">
          <h2 id="jobs-chart-title" className="m-0 text-base font-semibold">
            Phân bổ job theo nhóm
          </h2>
          <p className="mt-1.5 text-[12px] text-muted-foreground">
            So sánh số lượng công việc giữa các nhóm.
          </p>
        </div>
        <div className="h-75 w-full text-[12px] @max-[500px]:h-65">
          <ResponsiveContainer
            width="100%"
            height="100%"
            minWidth={0}
            initialDimension={{ width: 300, height: 280 }}
          >
            <BarChart
              data={jobs}
              layout="vertical"
              accessibilityLayer
              margin={{ top: 8, right: 28, bottom: 8, left: 0 }}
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
                width={90}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                tickFormatter={(name: string) => name.replace("Nhóm ", "")}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--popover)",
                  color: "var(--popover-foreground)",
                  borderColor: "var(--border)",
                }}
                itemStyle={{ color: "var(--popover-foreground)" }}
                cursor={{ fill: "var(--overview-soft)" }}
              />
              <Bar
                dataKey="jobs"
                name="Job"
                fill="var(--primary)"
                radius={[0, 5, 5, 0]}
                maxBarSize={48}
                isAnimationActive={false}
              >
                <LabelList
                  dataKey="jobs"
                  position="right"
                  fill="var(--foreground)"
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section
        className="min-w-0 rounded-[12px] border border-border bg-card p-6 @max-[500px]:p-4.5"
        aria-labelledby="submissions-chart-title"
      >
        <div className="mb-5">
          <h2
            id="submissions-chart-title"
            className="m-0 text-base font-semibold"
          >
            Trạng thái lượt gửi QC
          </h2>
          <p className="mt-1.5 text-[12px] text-muted-foreground">
            Phân bố các lượt gửi QC trong phạm vi đang xem.
          </p>
        </div>
        <div className="relative h-[220px] w-full text-[12px]">
          <ResponsiveContainer
            width="100%"
            height="100%"
            minWidth={0}
            initialDimension={{ width: 280, height: 220 }}
          >
            <PieChart accessibilityLayer>
              <Pie
                data={distribution.map((item) => ({
                  ...item,
                  fill: item.color,
                }))}
                dataKey="count"
                nameKey="label"
                innerRadius="65%"
                outerRadius="90%"
                paddingAngle={3}
                stroke="var(--card)"
                isAnimationActive={false}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--popover)",
                  color: "var(--popover-foreground)",
                  borderColor: "var(--border)",
                }}
                itemStyle={{ color: "var(--popover-foreground)" }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <strong className="text-[30px] leading-[1.3] font-semibold tabular-nums">
              {submissions}
            </strong>
            <span className="text-[12px] text-muted-foreground">
              lượt gửi QC
            </span>
          </div>
        </div>
        <ul
          className="mt-3 grid list-none gap-2.5 p-0 text-[12px]"
          aria-label="Chi tiết trạng thái lượt gửi QC"
        >
          {distribution.map((item) => (
            <li
              key={item.key}
              className="flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2">
                <i
                  aria-hidden="true"
                  className="inline-block size-2.5 rounded-[3px]"
                  style={{ background: item.color }}
                />
                {item.label}
              </span>
              <strong className="font-semibold tabular-nums">
                {item.count}{" "}
                <small className="text-[12px] font-normal text-muted-foreground">
                  (
                  {submissions
                    ? ((item.count / submissions) * 100).toLocaleString(
                        "vi-VN",
                        { maximumFractionDigits: 1 },
                      )
                    : 0}
                  %)
                </small>
              </strong>
            </li>
          ))}
        </ul>
        <p className="mt-[18px] text-[12px] text-muted-foreground">
          {submissions === 0
            ? "Chưa có lượt gửi QC trong phạm vi này."
            : "“Đã QC” là lượt đã được chấp nhận; số liệu theo trạng thái lượt gửi, độc lập với kết quả từng ô."}
        </p>
      </section>
    </div>
  );
}
