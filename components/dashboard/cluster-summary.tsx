import { ApiCluster } from "@/lib/api";
import { cn, clusterStatusColor } from "@/lib/utils";
import { SeverityBadge } from "@/components/ui/severity-badge";
import Link from "next/link";

export function ClusterSummary({ clusters }: { clusters: ApiCluster[] }) {
  const displayed = clusters.slice(0, 5);
  return (
    <div className="bg-bg-surface border border-border-subtle rounded-md p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-medium text-text-primary">Cluster Summary</p>
        <Link href="/incidents" className="text-[10px] text-accent-strong hover:text-white font-medium transition-colors">
          Explorer →
        </Link>
      </div>
      <div className="space-y-0">
        {displayed.map((cluster, i) => (
          <div
            key={cluster.id}
            className={cn(
              "flex items-start gap-3 py-2.5",
              i < displayed.length - 1 && "border-b border-border-subtle"
            )}
          >
            <div className="mt-0.5">
              <SeverityBadge severity={cluster.severity as "CRITICAL" | "HIGH" | "MEDIUM" | "LOW"} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-text-primary truncate">{cluster.label}</p>
              <p className="text-[10px] text-text-muted font-mono mt-0.5">
                {cluster.id} · {cluster.incident_count} breaks
              </p>
            </div>
            <span className={cn("text-[10px] font-mono font-medium shrink-0", clusterStatusColor(cluster.status))}>
              {cluster.status === "ACTIVE" ? "▲" : cluster.status === "STABLE" ? "●" : "▼"} {cluster.status}
            </span>
          </div>
        ))}
        {clusters.length === 0 && (
          <p className="text-xs text-text-muted py-4 text-center">No active clusters</p>
        )}
      </div>
    </div>
  );
}
