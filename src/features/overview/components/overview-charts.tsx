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
import "./overview.css";

export function OverviewCharts({ groups }: { groups: OverviewGroup[] }) {
  const distribution = getSubmissionDistribution(groups);
  const submissions = summarizeGroups(groups).submissions;
  const jobs = [...groups].sort((a, b) => b.jobs - a.jobs);
  return (
    <div className="overview-charts">
      <section className="overview-panel" aria-labelledby="jobs-chart-title">
        <div className="overview-panelHeading">
          <h2 id="jobs-chart-title">Phân bổ job theo nhóm</h2>
          <p>So sánh số lượng công việc giữa các nhóm.</p>
        </div>
        <div className="overview-chart">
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
              <Tooltip cursor={{ fill: "var(--overview-soft)" }} />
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
        className="overview-panel"
        aria-labelledby="submissions-chart-title"
      >
        <div className="overview-panelHeading">
          <h2 id="submissions-chart-title">Trạng thái lượt gửi QC</h2>
          <p>Phân bố các lượt gửi QC trong dữ liệu minh họa.</p>
        </div>
        <div className="overview-donut">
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
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="overview-donutTotal">
            <strong>{submissions}</strong>
            <span>lượt gửi QC</span>
          </div>
        </div>
        <ul
          className="overview-legend"
          aria-label="Chi tiết trạng thái lượt gửi QC"
        >
          {distribution.map((item) => (
            <li key={item.key}>
              <span>
                <i aria-hidden="true" style={{ background: item.color }} />
                {item.label}
              </span>
              <strong>
                {item.count}{" "}
                <small>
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
        <p className="overview-chartNote">
          “Đã QC” là lượt đã được kiểm tra; không đồng nghĩa toàn bộ job đã hoàn
          tất.
        </p>
      </section>
    </div>
  );
}
