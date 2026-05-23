import { MetricTile } from "@/components/dashboard/metric-tile";
import { FailureTrendChart } from "@/components/dashboard/failure-trend-chart";
import { SeverityDistribution } from "@/components/dashboard/severity-distribution";
import { IncidentFeed } from "@/components/dashboard/incident-feed";
import { CounterpartyChart } from "@/components/dashboard/counterparty-chart";
import { ClusterSummary } from "@/components/dashboard/cluster-summary";
import { HealthScore } from "@/components/dashboard/health-score";
import { API_BASE, ApiMetrics, ApiTrendPoint, ApiIncident, ApiCluster } from "@/lib/api";

async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${path}`, { next: { revalidate: 30 } });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function DashboardPage() {
  const [metrics, trend, cpBreaks, recentResp, clusters] = await Promise.all([
    fetchJson<ApiMetrics>("/dashboard/metrics"),
    fetchJson<ApiTrendPoint[]>("/dashboard/failure-trend"),
    fetchJson<Array<{ name: string; breaks: number; value: number }>>("/dashboard/counterparty-breaks"),
    fetchJson<{ total: number; incidents: ApiIncident[] }>("/incidents/?limit=8"),
    fetchJson<ApiCluster[]>("/clusters/"),
  ]);

  const m = metrics ?? {
    health_score: 74, total_incidents: 0, open_incidents: 0,
    critical_incidents: 0, escalated_incidents: 0, total_clusters: 0,
    active_clusters: 0, incidents_today: 0, incidents_24h_delta: 0,
    top_failure_type: "N/A", top_counterparty: "N/A",
  };

  const trendData = trend ?? [];
  const breakData = cpBreaks ?? [];
  const incidents = recentResp?.incidents ?? [];
  const clusterList = clusters ?? [];

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Metrics strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <HealthScore score={m.health_score} />
        <MetricTile
          label="Breaks Today"
          value={String(m.incidents_today)}
          delta={`${m.incidents_24h_delta >= 0 ? "+" : ""}${m.incidents_24h_delta} vs yesterday`}
          deltaPositive={m.incidents_24h_delta <= 0}
        />
        <MetricTile
          label="Open"
          value={String(m.open_incidents)}
          delta={`${m.total_incidents} total`}
          deltaPositive={true}
        />
        <MetricTile
          label="Critical"
          value={String(m.critical_incidents)}
          delta={m.critical_incidents > 0 ? "Requires action" : "All clear"}
          deltaPositive={m.critical_incidents === 0}
        />
        <MetricTile
          label="Clusters"
          value={String(m.active_clusters)}
          delta={`${m.total_clusters} total detected`}
          deltaPositive={m.active_clusters <= 5}
        />
        <MetricTile
          label="Escalated"
          value={String(m.escalated_incidents)}
          delta={m.escalated_incidents > 0 ? "Requires SVP review" : "None pending"}
          deltaPositive={m.escalated_incidents === 0}
          sub={m.escalated_incidents > 0 ? "SVP review required" : undefined}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="lg:col-span-2">
          <FailureTrendChart data={trendData} />
        </div>
        <SeverityDistribution
          critical={m.critical_incidents}
        />
      </div>

      {/* Main content row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="lg:col-span-2">
          <IncidentFeed incidents={incidents} />
        </div>
        <ClusterSummary clusters={clusterList} />
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <CounterpartyChart data={breakData} />
        {/* Recurrence heatmap */}
        <div className="bg-bg-surface border border-border-subtle rounded-md p-4">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-medium text-text-primary">Break Density — 5D × 12H</p>
            <span className="text-[10px] font-mono text-text-muted">London session · UTC+1</span>
          </div>
          <HeatmapGrid />
        </div>
      </div>
    </div>
  );
}

function HeatmapGrid() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const hours = ["07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18"];
  const values: Record<string, number> = {
    "Mon-08": 28, "Mon-09": 34, "Mon-14": 22, "Mon-15": 19,
    "Tue-08": 41, "Tue-09": 38, "Tue-13": 29, "Tue-14": 35,
    "Wed-08": 22, "Wed-09": 18, "Wed-14": 44, "Wed-15": 31,
    "Thu-08": 35, "Thu-09": 29, "Thu-14": 27, "Thu-15": 22,
    "Fri-08": 18, "Fri-09": 24, "Fri-13": 19, "Fri-14": 28,
  };

  function getColor(val: number): string {
    if (!val || val < 5) return "#1A1F2E";
    if (val < 15) return "#1E3A8A";
    if (val < 25) return "#1D4ED8";
    if (val < 35) return "#D97706";
    return "#DC2626";
  }

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1">
        <div className="flex flex-col gap-1 mr-1">
          <div className="h-5" />
          {days.map(d => (
            <div key={d} className="h-5 flex items-center">
              <span className="text-[9px] text-text-muted font-mono w-7">{d}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex gap-1 mb-0">
            {hours.map(h => (
              <div key={h} className="w-5 h-5 flex items-center justify-center">
                <span className="text-[9px] text-text-muted font-mono">{h}</span>
              </div>
            ))}
          </div>
          {days.map(day => (
            <div key={day} className="flex gap-1">
              {hours.map(hour => {
                const val = values[`${day}-${hour}`] ?? 3;
                return (
                  <div
                    key={hour}
                    title={`${day} ${hour}:00 — ${val} breaks`}
                    className="w-5 h-5 rounded-sm transition-opacity hover:opacity-80 cursor-default"
                    style={{ backgroundColor: getColor(val) }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-3 mt-3 text-[10px] text-text-muted font-mono">
        <span>Low</span>
        {["#1E3A8A","#1D4ED8","#D97706","#DC2626"].map(c => (
          <span key={c} className="w-3 h-3 rounded-sm inline-block" style={{background: c}} />
        ))}
        <span>High</span>
      </div>
    </div>
  );
}
