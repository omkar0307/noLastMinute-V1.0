"use client";

import { cn } from "@/lib/utils";
import type { ChartDataPoint } from "@/lib/types";
import {
  LineChart,
  BarChart,
  PieChart,
  Line,
  Bar,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import { BarChart3 } from "lucide-react";

type ChartType = "line" | "bar" | "pie" | "area";

interface ChartCardProps {
  title: string;
  type: ChartType;
  data: ChartDataPoint[];
  loading?: boolean;
  dataKey?: string;
  className?: string;
  height?: number;
}

const CHART_COLORS = [
  "#7c3aed",
  "#6d28d9",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#ef4444",
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="glass rounded-xl px-3 py-2 text-xs">
        <p className="text-white/60 mb-1">{label}</p>
        {payload.map((entry: { color: string; name: string; value: number }, i: number) => (
          <p key={i} className="text-white font-medium">
            <span style={{ color: entry.color }}>●</span> {entry.name}:{" "}
            {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
}

export default function ChartCard({
  title,
  type,
  data,
  loading = false,
  dataKey = "value",
  className,
  height = 250,
}: ChartCardProps) {
  const isEmpty = data.length === 0;

  return (
    <div className={cn("glass rounded-2xl p-5", className)}>
      <h3 className="text-sm font-semibold text-white mb-4">{title}</h3>

      {loading ? (
        <div className="space-y-3" style={{ height }}>
          <div className="w-full h-full rounded-xl bg-white/[0.04] animate-pulse flex items-center justify-center">
            <BarChart3 size={32} className="text-white/10" />
          </div>
        </div>
      ) : isEmpty ? (
        <div
          className="flex flex-col items-center justify-center text-center"
          style={{ height }}
        >
          <div className="w-12 h-12 rounded-xl bg-white/[0.06] flex items-center justify-center mb-3">
            <BarChart3 size={22} className="text-white/20" />
          </div>
          <p className="text-sm text-white/40">No data available yet</p>
          <p className="text-xs text-white/20 mt-1">
            Data will appear once tasks are tracked
          </p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={height}>
          {type === "line" ? (
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis
                dataKey="name"
                stroke="rgba(255,255,255,0.2)"
                fontSize={11}
                tickLine={false}
              />
              <YAxis
                stroke="rgba(255,255,255,0.2)"
                fontSize={11}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey={dataKey}
                stroke="#7c3aed"
                strokeWidth={2}
                dot={{ fill: "#7c3aed", r: 4 }}
                activeDot={{ r: 6, fill: "#7c3aed" }}
              />
            </LineChart>
          ) : type === "area" ? (
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis
                dataKey="name"
                stroke="rgba(255,255,255,0.2)"
                fontSize={11}
                tickLine={false}
              />
              <YAxis
                stroke="rgba(255,255,255,0.2)"
                fontSize={11}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey={dataKey}
                stroke="#7c3aed"
                fillOpacity={1}
                fill="url(#colorGradient)"
                strokeWidth={2}
              />
            </AreaChart>
          ) : type === "bar" ? (
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis
                dataKey="name"
                stroke="rgba(255,255,255,0.2)"
                fontSize={11}
                tickLine={false}
              />
              <YAxis
                stroke="rgba(255,255,255,0.2)"
                fontSize={11}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey={dataKey} radius={[6, 6, 0, 0]}>
                {data.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={CHART_COLORS[index % CHART_COLORS.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          ) : (
            <PieChart>
              <Tooltip content={<CustomTooltip />} />
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={4}
                dataKey={dataKey}
              >
                {data.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={CHART_COLORS[index % CHART_COLORS.length]}
                    stroke="transparent"
                  />
                ))}
              </Pie>
            </PieChart>
          )}
        </ResponsiveContainer>
      )}
    </div>
  );
}
