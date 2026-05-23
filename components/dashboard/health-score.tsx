"use client";
import { PieChart, Pie, Cell } from "recharts";

export function HealthScore({ score = 74 }: { score?: number }) {
  const remaining = 100 - score;
  const color = score >= 80 ? "#059669" : score >= 60 ? "#D97706" : "#DC2626";

  return (
    <div className="bg-bg-surface border border-border-subtle rounded-md p-4 flex flex-col items-center justify-center">
      <p className="text-[10px] text-text-muted uppercase tracking-widest font-medium mb-2">Ops Health</p>
      <div className="relative">
        <PieChart width={80} height={80}>
          <Pie
            data={[{ value: score }, { value: remaining }]}
            cx={35} cy={35}
            innerRadius={26} outerRadius={36}
            startAngle={90} endAngle={-270}
            dataKey="value"
            strokeWidth={0}
          >
            <Cell fill={color} />
            <Cell fill="#1A1F2E" />
          </Pie>
        </PieChart>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-semibold font-mono" style={{ color }}>{score}</span>
        </div>
      </div>
      <p className="text-[10px] font-mono text-text-muted mt-1">
        {score >= 80 ? "● Nominal" : score >= 60 ? "▼ Degraded" : "▼ Critical"}
      </p>
    </div>
  );
}
