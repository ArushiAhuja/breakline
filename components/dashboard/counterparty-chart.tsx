"use client";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload?.length) {
    return (
      <div className="bg-bg-elevated border border-border-dim rounded-md p-2 text-xs font-mono shadow-xl">
        <p className="text-text-primary">{payload[0].payload.name}</p>
        <p className="text-text-secondary">{payload[0].value} breaks</p>
      </div>
    );
  }
  return null;
};

export function CounterpartyChart({ data }: { data: Array<{ name: string; breaks: number; value: number }> }) {
  return (
    <div className="bg-bg-surface border border-border-subtle rounded-md p-4">
      <p className="text-sm font-medium text-text-primary mb-4">Counterparty Break Concentration</p>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 0, right: 20, left: 0, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="2 4" stroke="#1A1F2E" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 10, fill: "#4B5468", fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fontSize: 10, fill: "#8691A8", fontFamily: "IBM Plex Mono" }}
            axisLine={false}
            tickLine={false}
            width={95}
            tickFormatter={(v: string) => v.length > 14 ? v.slice(0, 14) + "…" : v}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "#161922" }} />
          <Bar dataKey="breaks" radius={[0, 2, 2, 0]} barSize={10}>
            {data.map((_, i) => (
              <Cell key={i} fill={i === 0 ? "#DC2626" : i < 3 ? "#D97706" : "#2563EB"} opacity={0.85} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
