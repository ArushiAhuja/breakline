"use client";
import { PieChart, Pie, Cell } from "recharts";

const SEVERITY_CONFIG = [
  { name: "CRITICAL", color: "#DC2626" },
  { name: "HIGH", color: "#D97706" },
  { name: "MEDIUM", color: "#CA8A04" },
  { name: "LOW", color: "#059669" },
];

interface SeverityDistributionProps {
  critical?: number;
  high?: number;
  medium?: number;
  low?: number;
}

export function SeverityDistribution({ critical = 7, high = 34, medium = 89, low = 4 }: SeverityDistributionProps) {
  const data = [
    { name: "CRITICAL", value: critical, color: "#DC2626" },
    { name: "HIGH", value: high, color: "#D97706" },
    { name: "MEDIUM", value: medium, color: "#CA8A04" },
    { name: "LOW", value: low, color: "#059669" },
  ];

  return (
    <div className="bg-bg-surface border border-border-subtle rounded-md p-4">
      <p className="text-sm font-medium text-text-primary mb-4">Severity Distribution</p>
      <div className="flex items-center gap-4">
        <PieChart width={80} height={80}>
          <Pie data={data} cx={35} cy={35} innerRadius={22} outerRadius={36} dataKey="value" strokeWidth={0}>
            {SEVERITY_CONFIG.map((entry, i) => <Cell key={i} fill={entry.color} />)}
          </Pie>
        </PieChart>
        <div className="space-y-2 flex-1">
          {data.map(d => (
            <div key={d.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                <span className="text-xs font-mono text-text-secondary">{d.name}</span>
              </div>
              <span className="text-xs font-mono font-semibold text-text-primary">{d.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
