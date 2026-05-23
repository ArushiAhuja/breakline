"use client";

import { useState, useMemo, useEffect } from "react";
import { ApiIncident, ApiCluster, api } from "@/lib/api";
import { SeverityBadge } from "@/components/ui/severity-badge";
import { StatusBadge } from "@/components/ui/status-badge";
import { ScoreBar } from "@/components/ui/score-bar";
import { IncidentDetailPanel } from "@/components/incidents/incident-detail-panel";
import { formatCurrency, timeAgo, cn } from "@/lib/utils";
import { Search, ChevronDown, X, RefreshCw } from "lucide-react";
import { AnimatePresence } from "framer-motion";

const SEVERITIES = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];
const STATUSES = ["OPEN", "ACKNOWLEDGED", "IN_PROGRESS", "ESCALATED", "RESOLVED", "MONITORING"];
const ASSET_CLASSES = ["IRD", "FX", "CREDIT", "FI", "EQ_DERIV", "RATES", "REPO"];

function getSlaLabel(settleDate: string | null): string | null {
  if (!settleDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const settle = new Date(settleDate);
  settle.setHours(0, 0, 0, 0);
  const diff = Math.round((settle.getTime() - today.getTime()) / 86400000);
  if (diff < 0) return "OVERDUE";
  if (diff === 0) return "T+0";
  if (diff === 1) return "T+1";
  if (diff === 2) return "T+2";
  return `T+${diff}`;
}

function SlaChip({ label }: { label: string | null }) {
  if (!label) return null;
  const color =
    label === "OVERDUE" ? "text-status-critical bg-status-critical-dim border-status-critical/30" :
    label === "T+0" ? "text-status-high bg-status-high-dim border-status-high/30" :
    label === "T+1" ? "text-status-medium bg-status-medium-dim border-status-medium/30" :
    "text-text-muted bg-bg-overlay border-border-subtle";
  return (
    <span className={cn("text-[9px] font-mono border rounded px-1 py-0.5", color)}>{label}</span>
  );
}

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<ApiIncident[]>([]);
  const [clusters, setClusters] = useState<ApiCluster[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIncident, setSelectedIncident] = useState<ApiIncident | null>(null);
  const [search, setSearch] = useState("");
  const [filterSeverity, setFilterSeverity] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterAsset, setFilterAsset] = useState("");
  const [filterCluster, setFilterCluster] = useState("");
  const [sortField, setSortField] = useState<keyof ApiIncident>("created_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  async function load() {
    setLoading(true);
    try {
      const [incResp, cluResp] = await Promise.all([
        api.incidents.list({ limit: 500 }),
        api.clusters.list(),
      ]);
      setIncidents(incResp.incidents);
      setClusters(cluResp);
    } catch (e) {
      console.error("Failed to load incidents", e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    return incidents
      .filter(inc => {
        if (search) {
          const q = search.toLowerCase();
          if (
            !inc.id.toLowerCase().includes(q) &&
            !inc.title.toLowerCase().includes(q) &&
            !inc.counterparty.toLowerCase().includes(q) &&
            !inc.failure_type.toLowerCase().includes(q)
          ) return false;
        }
        if (filterSeverity && inc.severity !== filterSeverity) return false;
        if (filterStatus && inc.status !== filterStatus) return false;
        if (filterAsset && inc.asset_class !== filterAsset) return false;
        if (filterCluster && inc.cluster_id !== filterCluster) return false;
        return true;
      })
      .sort((a, b) => {
        const aVal = String(a[sortField] ?? "");
        const bVal = String(b[sortField] ?? "");
        return sortDir === "desc" ? bVal.localeCompare(aVal) : aVal.localeCompare(bVal);
      });
  }, [incidents, search, filterSeverity, filterStatus, filterAsset, filterCluster, sortField, sortDir]);

  function toggleSort(field: keyof ApiIncident) {
    if (sortField === field) setSortDir(d => d === "desc" ? "asc" : "desc");
    else { setSortField(field); setSortDir("desc"); }
  }

  const clearFilters = () => {
    setSearch(""); setFilterSeverity(""); setFilterStatus("");
    setFilterAsset(""); setFilterCluster("");
  };

  const hasFilters = search || filterSeverity || filterStatus || filterAsset || filterCluster;

  return (
    <div className="flex gap-0 h-full -m-5 animate-fade-in">
      {/* Main table */}
      <div className={cn("flex flex-col flex-1 min-w-0 p-5", selectedIncident ? "hidden xl:flex" : "flex")}>
        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <div className="flex items-center gap-2 bg-bg-input border border-border-subtle rounded-md px-3 h-8 w-56">
            <Search className="w-3.5 h-3.5 text-text-muted shrink-0" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search incidents, counterparty…"
              className="bg-transparent text-xs text-text-primary placeholder:text-text-muted outline-none flex-1 min-w-0"
            />
          </div>

          <SelectFilter
            value={filterSeverity}
            onChange={setFilterSeverity}
            options={[{ value: "", label: "All Severity" }, ...SEVERITIES.map(s => ({ value: s, label: s }))]}
          />
          <SelectFilter
            value={filterStatus}
            onChange={setFilterStatus}
            options={[{ value: "", label: "All Status" }, ...STATUSES.map(s => ({ value: s, label: s.replace(/_/g, " ") }))]}
          />
          <SelectFilter
            value={filterAsset}
            onChange={setFilterAsset}
            options={[{ value: "", label: "All Classes" }, ...ASSET_CLASSES.map(a => ({ value: a, label: a }))]}
          />
          <SelectFilter
            value={filterCluster}
            onChange={setFilterCluster}
            options={[
              { value: "", label: "All Clusters" },
              ...clusters.map(c => ({ value: c.id, label: c.id })),
            ]}
          />

          {hasFilters && (
            <button onClick={clearFilters} className="flex items-center gap-1 text-xs text-text-muted hover:text-text-primary transition-colors">
              <X className="w-3 h-3" /> Clear
            </button>
          )}

          <button
            onClick={load}
            className="ml-1 flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors"
          >
            <RefreshCw className={cn("w-3 h-3", loading && "animate-spin")} />
          </button>

          <div className="ml-auto text-xs text-text-muted font-mono">
            {loading ? (
              <span className="animate-pulse">Loading…</span>
            ) : (
              <>{filtered.length} of {incidents.length} breaks</>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="bg-bg-surface border border-border-subtle rounded-md overflow-hidden flex-1 flex flex-col">
          <div className="overflow-auto flex-1">
            <table className="w-full ops-table">
              <thead className="sticky top-0 bg-bg-surface z-10">
                <tr>
                  <SortTh field="id" current={sortField} dir={sortDir} onClick={toggleSort}>Ref</SortTh>
                  <th>Title</th>
                  <SortTh field="failure_type" current={sortField} dir={sortDir} onClick={toggleSort}>Break Code</SortTh>
                  <th>Counterparty</th>
                  <SortTh field="asset_class" current={sortField} dir={sortDir} onClick={toggleSort}>Class</SortTh>
                  <SortTh field="severity" current={sortField} dir={sortDir} onClick={toggleSort}>Severity</SortTh>
                  <th>Status</th>
                  <SortTh field="recurrence_score" current={sortField} dir={sortDir} onClick={toggleSort}>Recurrence</SortTh>
                  <th className="hidden lg:table-cell">SLA</th>
                  <th className="hidden lg:table-cell">Notional</th>
                  <th className="hidden xl:table-cell">Cluster</th>
                  <SortTh field="created_at" current={sortField} dir={sortDir} onClick={toggleSort}>Age</SortTh>
                </tr>
              </thead>
              <tbody>
                {filtered.map(inc => (
                  <tr
                    key={inc.id}
                    onClick={() => setSelectedIncident(selectedIncident?.id === inc.id ? null : inc)}
                    className={cn(selectedIncident?.id === inc.id ? "selected" : "")}
                  >
                    <td>
                      <span className="font-mono text-text-secondary">{inc.id}</span>
                    </td>
                    <td>
                      <span className="text-text-primary max-w-[200px] block truncate" title={inc.title}>
                        {inc.title}
                      </span>
                    </td>
                    <td>
                      <span className="font-mono text-text-muted text-[10px]">{inc.failure_type}</span>
                    </td>
                    <td>
                      <span className="text-text-secondary max-w-[120px] block truncate" title={inc.counterparty}>
                        {inc.counterparty.split(" ").slice(0, 2).join(" ")}
                      </span>
                    </td>
                    <td>
                      <span className="font-mono text-text-muted text-[10px]">{inc.asset_class}</span>
                    </td>
                    <td>
                      <SeverityBadge severity={inc.severity as "CRITICAL" | "HIGH" | "MEDIUM" | "LOW"} />
                    </td>
                    <td>
                      <StatusBadge status={inc.status as "OPEN" | "ACKNOWLEDGED" | "IN_PROGRESS" | "ESCALATED" | "RESOLVED" | "MONITORING"} />
                    </td>
                    <td>
                      <ScoreBar score={inc.recurrence_score} />
                    </td>
                    <td className="hidden lg:table-cell">
                      <SlaChip label={getSlaLabel(inc.settle_date)} />
                    </td>
                    <td className="hidden lg:table-cell">
                      <span className="font-mono text-text-muted text-[10px]">
                        {inc.amount ? formatCurrency(inc.amount, inc.currency ?? "USD") : "—"}
                      </span>
                    </td>
                    <td className="hidden xl:table-cell">
                      {inc.cluster_id ? (
                        <span className="text-[10px] font-mono text-accent-strong">{inc.cluster_id}</span>
                      ) : (
                        <span className="text-text-muted">—</span>
                      )}
                    </td>
                    <td>
                      <span className="font-mono text-text-muted text-[10px]">{timeAgo(inc.created_at)}</span>
                    </td>
                  </tr>
                ))}
                {!loading && filtered.length === 0 && (
                  <tr>
                    <td colSpan={12} className="text-center py-12 text-xs text-text-muted">
                      No incidents match the current filters
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Detail panel */}
      <AnimatePresence>
        {selectedIncident && (
          <div className="w-full xl:w-[400px] shrink-0 flex flex-col border-l border-border-subtle">
            <IncidentDetailPanel
              incident={selectedIncident}
              onClose={() => setSelectedIncident(null)}
              onUpdated={(updated) => {
                setIncidents(prev => prev.map(i => i.id === updated.id ? updated : i));
                setSelectedIncident(updated);
              }}
            />
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SelectFilter({
  value, onChange, options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="h-8 pl-3 pr-7 bg-bg-input border border-border-subtle rounded-md text-xs text-text-primary appearance-none outline-none focus:border-border-strong cursor-pointer"
      >
        {options.map(o => (
          <option key={o.value} value={o.value} className="bg-bg-elevated">
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-text-muted pointer-events-none" />
    </div>
  );
}

function SortTh({
  field, current, dir, onClick, children,
}: {
  field: keyof ApiIncident;
  current: keyof ApiIncident;
  dir: "asc" | "desc";
  onClick: (f: keyof ApiIncident) => void;
  children: React.ReactNode;
}) {
  const active = field === current;
  return (
    <th
      className="cursor-pointer select-none hover:text-text-secondary transition-colors"
      onClick={() => onClick(field)}
    >
      <span className="inline-flex items-center gap-1">
        {children}
        <span className="text-[10px]">{active ? (dir === "desc" ? "↓" : "↑") : ""}</span>
      </span>
    </th>
  );
}
