"use client";

import React, { useId, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart as RAreaChart,
  Area,
  BarChart as RBarChart,
  Bar,
  LineChart as RLineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  RadarChart as RRadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Feedback";
import { cn } from "@/lib/cn";

export type ChartPeriod = "7d" | "30d" | "all";

export const CHART_COLORS = [
  "#147BFF", // chart-1 Electric Blue
  "#00D9FF", // chart-2 Neon Cyan
  "#21D6A0", // chart-3 Mint
  "#8B5CF6", // chart-4 Violet
  "#F472B6", // chart-5 Pink
  "#FFB84D", // chart-6 Amber
  "#FF8A3D", // chart-7 Orange
];

const GLASS_TOOLTIP_STYLE: React.CSSProperties = {
  backgroundColor: "rgba(8, 26, 53, 0.92)",
  backdropFilter: "blur(12px)",
  border: "1px solid #193A65",
  borderRadius: "12px",
  color: "#FFFFFF",
  fontSize: "12px",
  boxShadow: "0 12px 32px rgba(2, 8, 23, 0.7)",
};

export function ChartCard({
  title,
  subtitle,
  accentColor = "#147BFF",
  loading = false,
  empty = false,
  emptyText = "No chart data yet.",
  period,
  onPeriodChange,
  legend,
  ariaLabel,
  className,
  children,
}: {
  title: string;
  subtitle?: string;
  accentColor?: string;
  loading?: boolean;
  empty?: boolean;
  emptyText?: string;
  period?: ChartPeriod;
  onPeriodChange?: (p: ChartPeriod) => void;
  legend?: React.ReactNode;
  ariaLabel?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Card
      accentTop={accentColor}
      className={cn("flex flex-col justify-between", className)}
      role="region"
      aria-label={ariaLabel || title}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-white">{title}</h3>
          {subtitle && <p className="text-xs text-[#A7B8D0] mt-0.5">{subtitle}</p>}
        </div>

        {onPeriodChange && period && (
          <div
            role="group"
            aria-label="Chart time period"
            className="inline-flex items-center rounded-xl bg-[#06142B] border border-[#193A65] p-0.5 self-start"
          >
            {(
              [
                ["7d", "7d"],
                ["30d", "30d"],
                ["all", "All"],
              ] as Array<[ChartPeriod, string]>
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                onClick={() => onPeriodChange(val)}
                className={cn(
                  "px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer",
                  period === val
                    ? "bg-[#147BFF] text-white"
                    : "text-[#A7B8D0] hover:text-white"
                )}
              >
                {lbl}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="space-y-3 py-4">
          <Skeleton className="h-44 w-full" />
        </div>
      ) : empty ? (
        <div className="h-48 rounded-xl bg-[#06142B]/80 border border-dashed border-[#193A65] flex items-center justify-center px-4 text-center">
          <p className="text-xs text-[#A7B8D0]">{emptyText}</p>
        </div>
      ) : (
        <div className="w-full" tabIndex={0}>
          {children}
        </div>
      )}

      {legend && <div className="mt-3 pt-3 border-t border-[#193A65]/60">{legend}</div>}
    </Card>
  );
}

export function CognitoAreaChart({
  data,
  xKey,
  yKey,
  name = "Value",
  color = "#147BFF",
  height = 220,
}: {
  data: Array<Record<string, unknown>>;
  xKey: string;
  yKey: string;
  name?: string;
  color?: string;
  height?: number;
}) {
  const gradId = useId().replace(/:/g, "");
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RAreaChart data={data} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id={`area-${gradId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.55} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#193A65" strokeOpacity={0.45} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey={xKey} stroke="#A7B8D0" fontSize={11} tickLine={false} axisLine={false} />
          <YAxis stroke="#A7B8D0" fontSize={11} tickLine={false} axisLine={false} />
          <Tooltip contentStyle={GLASS_TOOLTIP_STYLE} />
          <Area
            type="monotone"
            dataKey={yKey}
            name={name}
            stroke={color}
            strokeWidth={2.5}
            fill={`url(#area-${gradId})`}
            animationDuration={700}
          />
        </RAreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CognitoBarChart({
  data,
  xKey,
  bars,
  layout = "horizontal",
  stacked = false,
  height = 220,
}: {
  data: Array<Record<string, unknown>>;
  xKey: string;
  bars: Array<{ key: string; name: string; color: string }>;
  layout?: "horizontal" | "vertical";
  stacked?: boolean;
  height?: number;
}) {
  const gradId = useId().replace(/:/g, "");
  const isVertical = layout === "vertical";

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RBarChart
          data={data}
          layout={isVertical ? "vertical" : "horizontal"}
          margin={{ top: 8, right: 12, left: isVertical ? 16 : -14, bottom: 0 }}
        >
          <defs>
            {bars.map((b, i) => (
              <linearGradient
                key={b.key}
                id={`bar-${gradId}-${i}`}
                x1="0"
                y1="0"
                x2={isVertical ? "1" : "0"}
                y2={isVertical ? "0" : "1"}
              >
                <stop offset="0%" stopColor={b.color} stopOpacity={0.95} />
                <stop offset="100%" stopColor={b.color} stopOpacity={0.22} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid stroke="#193A65" strokeOpacity={0.4} strokeDasharray="3 3" />
          {isVertical ? (
            <>
              <XAxis type="number" stroke="#A7B8D0" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis
                type="category"
                dataKey={xKey}
                stroke="#A7B8D0"
                fontSize={11}
                width={96}
                tickLine={false}
                axisLine={false}
              />
            </>
          ) : (
            <>
              <XAxis dataKey={xKey} stroke="#A7B8D0" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#A7B8D0" fontSize={11} tickLine={false} axisLine={false} />
            </>
          )}
          <Tooltip contentStyle={GLASS_TOOLTIP_STYLE} cursor={{ fill: "rgba(20, 123, 255, 0.08)" }} />
          {bars.length > 1 && <Legend wrapperStyle={{ fontSize: "11px", color: "#A7B8D0" }} />}
          {bars.map((b, i) => (
            <Bar
              key={b.key}
              dataKey={b.key}
              name={b.name}
              stackId={stacked ? "stack" : undefined}
              fill={`url(#bar-${gradId}-${i})`}
              stroke={b.color}
              strokeWidth={1}
              radius={[6, 6, 0, 0]}
              animationDuration={700}
            />
          ))}
        </RBarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CognitoLineChart({
  data,
  xKey,
  yKey,
  name = "Score",
  color = "#00D9FF",
  height = 220,
}: {
  data: Array<Record<string, unknown>>;
  xKey: string;
  yKey: string;
  name?: string;
  color?: string;
  height?: number;
}) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RLineChart data={data} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
          <CartesianGrid stroke="#193A65" strokeOpacity={0.4} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey={xKey} stroke="#A7B8D0" fontSize={11} tickLine={false} axisLine={false} />
          <YAxis stroke="#A7B8D0" fontSize={11} tickLine={false} axisLine={false} />
          <Tooltip contentStyle={GLASS_TOOLTIP_STYLE} />
          <Line
            type="monotone"
            dataKey={yKey}
            name={name}
            stroke={color}
            strokeWidth={2.5}
            dot={{ r: 4, fill: color, stroke: "#020817", strokeWidth: 2 }}
            activeDot={{ r: 6 }}
            animationDuration={700}
          />
        </RLineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CognitoDonutChart({
  data,
  centerLabel,
  centerValue,
  height = 220,
}: {
  data: Array<{ name: string; value: number; color?: string }>;
  centerLabel: string;
  centerValue: string | number;
  height?: number;
}) {
  return (
    <div className="relative" style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="48%"
            innerRadius={52}
            outerRadius={76}
            paddingAngle={3}
            stroke="#020817"
            strokeWidth={2}
            animationDuration={700}
          >
            {data.map((entry, idx) => (
              <Cell
                key={entry.name}
                fill={entry.color || CHART_COLORS[idx % CHART_COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip contentStyle={GLASS_TOOLTIP_STYLE} />
          <Legend wrapperStyle={{ fontSize: "11px", color: "#A7B8D0" }} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-7">
        <span className="text-xl font-extrabold text-white">{centerValue}</span>
        <span className="text-[10px] uppercase tracking-wider text-[#A7B8D0]">{centerLabel}</span>
      </div>
    </div>
  );
}

export function CognitoRadarChart({
  data,
  angleKey,
  valueKey,
  color = "#8B5CF6",
  height = 230,
}: {
  data: Array<Record<string, unknown>>;
  angleKey: string;
  valueKey: string;
  color?: string;
  height?: number;
}) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RRadarChart data={data} cx="50%" cy="50%" outerRadius="72%">
          <PolarGrid stroke="#193A65" />
          <PolarAngleAxis dataKey={angleKey} tick={{ fill: "#A7B8D0", fontSize: 11 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: "#A7B8D0", fontSize: 10 }} />
          <Tooltip contentStyle={GLASS_TOOLTIP_STYLE} />
          <Radar
            name="Accuracy %"
            dataKey={valueKey}
            stroke={color}
            fill={color}
            fillOpacity={0.32}
            animationDuration={700}
          />
        </RRadarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Sparkline({
  data,
  dataKey,
  color = "#00D9FF",
}: {
  data: Array<Record<string, unknown>>;
  dataKey: string;
  color?: string;
}) {
  return (
    <div className="h-10 w-24">
      <ResponsiveContainer width="100%" height="100%">
        <RLineChart data={data}>
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={2}
            dot={false}
            animationDuration={600}
          />
        </RLineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StudyStreakHeatmap({
  days,
}: {
  days: Array<{ date: string; count: number }>;
}) {
  const [hovered, setHovered] = useState<{ date: string; count: number } | null>(null);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-7 gap-2">
        {days.map((d) => {
          const level =
            d.count === 0
              ? "bg-[#06142B] border-[#193A65]"
              : d.count === 1
                ? "bg-[#147BFF]/30 border-[#147BFF]/50"
                : d.count === 2
                  ? "bg-[#147BFF]/65 border-[#147BFF]"
                  : "bg-[#00D9FF]/80 border-[#00D9FF]";
          return (
            <button
              key={d.date}
              type="button"
              onMouseEnter={() => setHovered(d)}
              onFocus={() => setHovered(d)}
              aria-label={`${d.date}: ${d.count} study actions`}
              className={cn(
                "h-8 rounded-lg border transition-transform hover:scale-105 cursor-pointer flex items-center justify-center text-[10px] font-semibold",
                level,
                d.count >= 3 ? "text-[#020817]" : "text-[#A7B8D0]"
              )}
            >
              {d.count > 0 ? d.count : ""}
            </button>
          );
        })}
      </div>
      <div className="flex items-center justify-between text-[11px] text-[#A7B8D0]">
        <span>{hovered ? `${hovered.date} · ${hovered.count} activities` : "28-day study consistency"}</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <span className="h-3 w-3 rounded bg-[#06142B] border border-[#193A65]" />
          <span className="h-3 w-3 rounded bg-[#147BFF]/35" />
          <span className="h-3 w-3 rounded bg-[#147BFF]/75" />
          <span className="h-3 w-3 rounded bg-[#00D9FF]" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
