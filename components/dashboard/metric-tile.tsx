import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface MetricTileProps {
  label: string;
  value: string | number;
  delta?: string;
  deltaPositive?: boolean;
  sub?: string;
  icon?: ReactNode;
  accentColor?: string;
}

export function MetricTile({ label, value, delta, deltaPositive, sub }: MetricTileProps) {
  return (
    <div className="bg-bg-surface border border-border-subtle rounded-md p-4 flex flex-col gap-2">
      <p className="text-[10px] text-text-muted uppercase tracking-widest font-medium">{label}</p>
      <p className="text-2xl font-semibold font-mono text-text-primary">{value}</p>
      {delta && (
        <p className={cn("text-xs font-mono", deltaPositive ? "text-status-low" : "text-status-critical")}>
          {deltaPositive ? "▲" : "▼"} {delta}
        </p>
      )}
      {sub && <p className="text-[10px] text-text-muted">{sub}</p>}
    </div>
  );
}
