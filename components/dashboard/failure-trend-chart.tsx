"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { ApiTrendPoint } from "@/lib/api";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-bg-elevated border border-border-dim rounded-md p-3 text-xs font-mono shadow-xl">
        <p className="text-text-secondary mb-2">{label}</p>
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        {payload.map((p: any) => (
          <div key={p.dataKey} className="flex items-center gap-2 mb-1">
            <span style={{ color: p.color }}>■</span>
            <span className="text-text-muted capitalize">{p.dataKey}:</span>
            <span className="text-text-primary font-medium">{p.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export function FailureTrendChart({ data }: { data: ApiTrendPoint[] }) {
  return (
    <div className="bg-bg-surface border border-border-subtle rounded-md p-4">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-medium text-text-primary">Break Volume — 30D</p>
        <div className="flex items-center gap-4 text-[10px] text-text-muted">
          <span className="flex items-center gap-1.5"><span style={{color:"#2563EB"}}>━</span> Settlement</span>
          <span className="flex items-center gap-1.5"><span style={{color:"#D97706"}}>━</span> Reconciliation</span>
          <span className="flex items-center gap-1.5"><span style={{color:"#DC2626"}}>━</span> SWIFT</span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={160}>
        <AreaChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="gSettlements" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gReconciliation" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#D97706" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#D97706" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gSwift" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#DC2626" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#DC2626" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="2 4" stroke="#1A1F2E" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 10, fill: "#4B5468", fontFamily: "IBM Plex Mono" }}
            axisLine={false}
            tickLine={false}
            interval={3}
          />
          <YAxis
            tick={{ fontSize: 10, fill: "#4B5468", fontFamily: "IBM Plex Mono" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="settlements" stroke="#2563EB" strokeWidth={1.5} fill="url(#gSettlements)" />
          <Area type="monotone" dataKey="reconciliation" stroke="#D97706" strokeWidth={1.5} fill="url(#gReconciliation)" />
          <Area type="monotone" dataKey="swift" stroke="#DC2626" strokeWidth={1.5} fill="url(#gSwift)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
