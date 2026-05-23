export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

// ─── Raw API types (snake_case from backend) ──────────────────────────────────

export interface ApiIncident {
  id: string;
  title: string;
  failure_type: string;
  counterparty: string;
  asset_class: string;
  instrument: string | null;
  severity: string;
  status: string;
  cluster_id: string | null;
  recurrence_score: number;
  probable_cause: string | null;
  amount: number | null;
  currency: string | null;
  settle_date: string | null;
  trade_ref: string | null;
  is_anomaly: boolean;
  anomaly_score: number;
  created_at: string;
  owner?: string | null;
  tags?: string[] | null;
  resolution_notes?: string | null;
  escalated_to?: string | null;
  escalation_comment?: string | null;
}

export interface ApiCluster {
  id: string;
  label: string;
  dominant_failure_type: string;
  severity: string;
  status: string;
  incident_count: number;
  affected_counterparties: string[];
  first_seen: string;
  last_seen: string;
  ai_summary?: string | null;
}

export interface ApiTimelineEvent {
  id: string;
  timestamp: string;
  event_type: string;
  title: string;
  description: string;
  linked_incident_ids: string[];
  confidence: number;
  severity: string | null;
  source: string;
}

export interface ApiMetrics {
  total_incidents: number;
  open_incidents: number;
  critical_incidents: number;
  escalated_incidents: number;
  total_clusters: number;
  active_clusters: number;
  health_score: number;
  incidents_today: number;
  incidents_24h_delta: number;
  top_failure_type: string;
  top_counterparty: string;
}

export interface ApiTrendPoint {
  date: string;
  settlements: number;
  reconciliation: number;
  swift: number;
  total: number;
}

export interface ApiAnalysisResult {
  id: string;
  query: string;
  summary: string;
  evidence: Array<{
    id: number;
    title: string;
    detail: string;
    confidence: string;
    timestamp: string | null;
  }>;
  similar_incidents: Array<{
    period: string;
    count: number;
    similarity: number;
    resolution: string;
  }>;
  recommendation: string;
  confidence_score: number;
  model_used: string;
  processing_time_ms: number;
  created_at: string;
}

export interface ApiNote {
  id: string;
  incident_id: string;
  author: string;
  content: string;
  note_type: string;
  created_at: string;
}

export interface ApiAuditEntry {
  id: string;
  incident_id: string;
  action: string;
  actor: string;
  old_value: string | null;
  new_value: string | null;
  comment: string | null;
  created_at: string;
}

// ─── Fetch helpers ─────────────────────────────────────────────────────────────

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${await res.text()}`);
  return res.json();
}

// ─── Dashboard ─────────────────────────────────────────────────────────────────

export const api = {
  dashboard: {
    metrics: () => apiFetch<ApiMetrics>("/dashboard/metrics"),
    failureTrend: () => apiFetch<ApiTrendPoint[]>("/dashboard/failure-trend"),
    counterpartyBreaks: () =>
      apiFetch<Array<{ name: string; breaks: number; value: number }>>(
        "/dashboard/counterparty-breaks"
      ),
  },

  incidents: {
    list: (params?: {
      severity?: string;
      status?: string;
      asset_class?: string;
      failure_type?: string;
      counterparty?: string;
      cluster_id?: string;
      limit?: number;
      offset?: number;
    }) => {
      const qs = params
        ? "?" + new URLSearchParams(
            Object.entries(params)
              .filter(([, v]) => v != null && v !== "")
              .map(([k, v]) => [k, String(v)])
          ).toString()
        : "";
      return apiFetch<{ total: number; incidents: ApiIncident[]; limit: number; offset: number }>(
        `/incidents/${qs}`
      );
    },
    get: (id: string) => apiFetch<ApiIncident>(`/incidents/${id}`),
    similar: (id: string) => apiFetch<ApiIncident[]>(`/incidents/${id}/similar`),
    updateStatus: (id: string, status: string) =>
      apiFetch<{ id: string; status: string }>(`/incidents/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    escalate: (id: string, body: { escalate_to: string; comment: string; severity_override?: string }) =>
      apiFetch<ApiIncident>(`/incidents/${id}/escalate`, { method: "POST", body: JSON.stringify(body) }),
    assign: (id: string, body: { owner: string; comment?: string }) =>
      apiFetch<{ id: string; owner: string }>(`/incidents/${id}/assign`, { method: "POST", body: JSON.stringify(body) }),
    resolve: (id: string, body: { resolution_notes: string; actor: string }) =>
      apiFetch<ApiIncident>(`/incidents/${id}/resolve`, { method: "POST", body: JSON.stringify(body) }),
    getNotes: (id: string) => apiFetch<ApiNote[]>(`/incidents/${id}/notes`),
    addNote: (id: string, body: { content: string; author: string; note_type?: string }) =>
      apiFetch<ApiNote>(`/incidents/${id}/notes`, { method: "POST", body: JSON.stringify(body) }),
    getAudit: (id: string) => apiFetch<ApiAuditEntry[]>(`/incidents/${id}/audit`),
  },

  clusters: {
    list: () => apiFetch<ApiCluster[]>("/clusters/"),
    get: (id: string) => apiFetch<ApiCluster>(`/clusters/${id}`),
  },

  timeline: {
    events: (eventType?: string) => {
      const qs = eventType && eventType !== "ALL" ? `?event_type=${eventType}` : "";
      return apiFetch<ApiTimelineEvent[]>(`/timeline/${qs}`);
    },
  },

  analysis: {
    query: (body: { query: string; analysis_type?: string; scope?: object }) =>
      apiFetch<ApiAnalysisResult>("/analysis/query", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    history: () =>
      apiFetch<Array<{ id: string; query: string; analysis_type: string; confidence_score: number; model_used: string; created_at: string }>>(
        "/analysis/history"
      ),
  },
};
