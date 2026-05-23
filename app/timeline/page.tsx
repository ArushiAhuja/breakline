"use client";

import { useState, useEffect } from "react";
import { ApiTimelineEvent, api } from "@/lib/api";
import { formatDate, formatTime, cn } from "@/lib/utils";
import { AlertTriangle, Zap, Terminal, TrendingUp, CheckCircle, ChevronDown, ChevronUp, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";

const eventTypeConfig = {
  SYSTEM: { icon: Terminal, color: "text-accent-strong", bg: "bg-accent-tint border-accent-ghost", label: "SYSTEM" },
  INCIDENT: { icon: AlertTriangle, color: "text-status-critical", bg: "bg-status-critical-dim border-status-critical/30", label: "INCIDENT" },
  OPS: { icon: TrendingUp, color: "text-status-high", bg: "bg-status-high-dim border-status-high/30", label: "OPS" },
  ESCALATION: { icon: Zap, color: "text-status-critical", bg: "bg-status-critical-dim border-status-critical/30", label: "ESCALATION" },
  RESOLUTION: { icon: CheckCircle, color: "text-status-low", bg: "bg-status-low-dim border-status-low/30", label: "RESOLUTION" },
};

function groupByDay(events: ApiTimelineEvent[]) {
  const groups: Record<string, ApiTimelineEvent[]> = {};
  for (const evt of events) {
    const day = evt.timestamp.split("T")[0];
    if (!groups[day]) groups[day] = [];
    groups[day].push(evt);
  }
  return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
}

export default function TimelinePage() {
  const [events, setEvents] = useState<ApiTimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedEvents, setExpandedEvents] = useState<Set<string>>(new Set());
  const [filterType, setFilterType] = useState<string>("ALL");

  async function load() {
    setLoading(true);
    try {
      const data = await api.timeline.events();
      setEvents(data);
      // Auto-expand the most recent critical incident events
      const critical = data
        .filter(e => e.event_type === "INCIDENT" && e.severity === "CRITICAL")
        .slice(-2)
        .map(e => e.id);
      setExpandedEvents(new Set(critical));
    } catch (e) {
      console.error("Timeline fetch failed", e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = events.filter(e => filterType === "ALL" || e.event_type === filterType);
  const grouped = groupByDay(filtered);

  function toggleExpand(id: string) {
    setExpandedEvents(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  const criticalCount = events.filter(e => e.event_type === "INCIDENT" && e.severity === "CRITICAL").length;
  const escalationCount = events.filter(e => e.event_type === "ESCALATION").length;

  return (
    <div className="max-w-3xl animate-fade-in">
      {/* Filter + controls */}
      <div className="flex items-center gap-2 mb-6 flex-wrap">
        {["ALL", "INCIDENT", "SYSTEM", "OPS", "ESCALATION", "RESOLUTION"].map(type => (
          <button
            key={type}
            onClick={() => setFilterType(type)}
            className={cn(
              "px-3 h-7 rounded-md text-xs font-medium transition-colors",
              filterType === type
                ? "bg-accent-tint border border-accent-ghost text-accent-strong"
                : "bg-bg-surface border border-border-subtle text-text-muted hover:text-text-primary"
            )}
          >
            {type}
          </button>
        ))}
        <button
          onClick={load}
          className="ml-auto flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors"
        >
          <RefreshCw className={cn("w-3 h-3", loading && "animate-spin")} />
        </button>
        {!loading && (
          <span className="text-[10px] font-mono text-text-muted">{events.length} events</span>
        )}
      </div>

      {/* Summary strip */}
      {!loading && events.length > 0 && (
        <div className="bg-bg-surface border border-border-dim rounded-md p-3 mb-6">
          <p className="text-[10px] text-text-muted uppercase tracking-widest font-medium mb-2">Forensic Summary</p>
          <div className="flex items-center gap-6 text-xs text-text-secondary">
            <span><span className="font-mono text-text-primary">{events.length}</span> total events</span>
            <span><span className="font-mono text-status-critical">{criticalCount}</span> critical incidents</span>
            <span><span className="font-mono text-status-high">{escalationCount}</span> escalations</span>
            <span><span className="font-mono text-text-muted">{grouped.length}</span> trading days</span>
          </div>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="flex items-center justify-center py-16 gap-3">
          <div className="w-4 h-4 border-2 border-accent-strong border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-text-muted font-mono">Reconstructing timeline…</p>
        </div>
      )}

      {/* Empty state */}
      {!loading && events.length === 0 && (
        <div className="text-center py-16">
          <p className="text-sm text-text-muted">No timeline events detected.</p>
          <p className="text-xs text-text-muted mt-1">Upload data to reconstruct the ops timeline.</p>
        </div>
      )}

      {/* Timeline */}
      {!loading && events.length > 0 && (
        <div className="relative">
          <div className="absolute left-[27px] top-0 bottom-0 w-px bg-border-subtle" />

          {grouped.map(([day, dayEvents]) => (
            <div key={day} className="mb-6">
              {/* Day header */}
              <div className="flex items-center gap-3 mb-4 relative">
                <div className="w-[55px] shrink-0 flex justify-center">
                  <div className="w-3 h-3 rounded-full bg-border-dim border-2 border-bg-base z-10" />
                </div>
                <span className="text-xs font-semibold text-text-secondary bg-bg-base px-2">
                  {formatDate(day + "T00:00:00Z")}
                </span>
              </div>

              {/* Events */}
              <div className="space-y-3">
                {dayEvents
                  .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
                  .map((evt, i) => {
                    const config = eventTypeConfig[evt.event_type as keyof typeof eventTypeConfig] ?? eventTypeConfig.OPS;
                    const Icon = config.icon;
                    const expanded = expandedEvents.has(evt.id);

                    return (
                      <motion.div
                        key={evt.id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.03, duration: 0.15 }}
                        className="flex gap-3 relative"
                      >
                        {/* Icon */}
                        <div className="w-[55px] shrink-0 flex justify-center">
                          <div className={cn(
                            "w-9 h-9 rounded-md border flex items-center justify-center z-10 bg-bg-base",
                            config.bg
                          )}>
                            <Icon className={cn("w-4 h-4", config.color)} />
                          </div>
                        </div>

                        {/* Content */}
                        <div
                          className={cn(
                            "flex-1 bg-bg-surface border border-border-subtle rounded-md p-3 cursor-pointer hover:border-border-dim transition-colors",
                            evt.event_type === "INCIDENT" && "border-status-critical/20",
                            evt.event_type === "ESCALATION" && "border-status-critical/20",
                            evt.event_type === "RESOLUTION" && "border-status-low/20",
                          )}
                          onClick={() => toggleExpand(evt.id)}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <span className={cn("text-[10px] font-mono font-medium", config.color)}>
                                  {config.label}
                                </span>
                                <span className="text-[10px] font-mono text-text-muted">
                                  {formatTime(evt.timestamp)}
                                </span>
                                {evt.confidence > 0 && (
                                  <span className="text-[10px] font-mono text-text-muted">
                                    conf: {Math.round(evt.confidence * 100)}%
                                  </span>
                                )}
                                {evt.source === "DETECTED" && (
                                  <span className="text-[9px] font-mono text-text-muted bg-bg-overlay border border-border-subtle px-1 rounded">AUTO</span>
                                )}
                              </div>
                              <p className="text-sm font-medium text-text-primary">{evt.title}</p>
                            </div>
                            <button className="text-text-muted shrink-0 mt-0.5">
                              {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            </button>
                          </div>

                          {expanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              transition={{ duration: 0.12 }}
                              className="overflow-hidden"
                            >
                              <p className="text-xs text-text-secondary mt-2 leading-relaxed border-t border-border-subtle pt-2">
                                {evt.description}
                              </p>
                              {evt.linked_incident_ids && evt.linked_incident_ids.length > 0 && (
                                <div className="flex gap-1.5 mt-2 flex-wrap">
                                  {evt.linked_incident_ids.map(id => (
                                    <span key={id} className="text-[10px] font-mono text-accent-strong bg-accent-tint border border-accent-ghost px-1.5 py-0.5 rounded">
                                      {id}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </motion.div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
