"use client";

import { useState, useRef } from "react";
import { suggestedQueries } from "@/lib/data";
import { ApiAnalysisResult, api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Play, ChevronRight, CheckCircle, Info, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const CONFIDENCE_COLORS: Record<string, string> = {
  HIGH: "text-status-low",
  MEDIUM: "text-status-high",
  LOW: "text-status-critical",
};

export default function RootCausePage() {
  const [activeQuery, setActiveQuery] = useState("");
  const [result, setResult] = useState<ApiAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"pattern" | "explain" | "audit" | "compare">("pattern");
  const [assetFilter, setAssetFilter] = useState("All");
  const [counterpartyFilter, setCounterpartyFilter] = useState("All");
  const queryRef = useRef<HTMLTextAreaElement>(null);

  async function runQuery(q: string) {
    if (!q.trim()) return;
    setActiveQuery(q);
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const res = await api.analysis.query({
        query: q,
        analysis_type: activeTab,
        scope: {
          asset_class: assetFilter !== "All" ? assetFilter : undefined,
          counterparty: counterpartyFilter !== "All" ? counterpartyFilter : undefined,
        },
      });
      setResult(res);
    } catch (e) {
      setError("Analysis engine unavailable — ensure Ollama and the backend are running.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const confidenceLabel = result
    ? result.confidence_score >= 0.8 ? "HIGH" : result.confidence_score >= 0.6 ? "MEDIUM" : "LOW"
    : null;

  return (
    <div className="flex gap-5 h-full -mt-1 animate-fade-in">
      {/* Left panel */}
      <div className="w-64 shrink-0 space-y-4">
        {/* Analysis type */}
        <div className="bg-bg-surface border border-border-subtle rounded-md p-4">
          <p className="text-[10px] text-text-muted uppercase tracking-widest font-medium mb-3">Analysis Mode</p>
          <div className="space-y-1">
            {[
              { key: "pattern", label: "Pattern Search" },
              { key: "explain", label: "Failure Explanation" },
              { key: "audit", label: "Counterparty Audit" },
              { key: "compare", label: "Change Correlation" },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key as "pattern" | "explain" | "audit" | "compare")}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs text-left transition-colors",
                  activeTab === key
                    ? "bg-accent-tint text-accent-strong font-medium border border-accent-ghost"
                    : "text-text-secondary hover:bg-bg-overlay hover:text-text-primary"
                )}
              >
                <ChevronRight className={cn("w-3 h-3", activeTab === key ? "text-accent-strong" : "text-text-muted")} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Scope */}
        <div className="bg-bg-surface border border-border-subtle rounded-md p-4">
          <p className="text-[10px] text-text-muted uppercase tracking-widest font-medium mb-3">Scope Filters</p>
          <div className="space-y-2">
            <div>
              <label className="text-[10px] text-text-muted mb-1 block">Asset Class</label>
              <select
                value={assetFilter}
                onChange={e => setAssetFilter(e.target.value)}
                className="w-full h-7 bg-bg-input border border-border-subtle rounded-md px-2 text-xs text-text-primary outline-none appearance-none"
              >
                {["All", "IRD", "FX", "CREDIT", "FI", "EQ_DERIV", "REPO"].map(v => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] text-text-muted mb-1 block">Counterparty</label>
              <select
                value={counterpartyFilter}
                onChange={e => setCounterpartyFilter(e.target.value)}
                className="w-full h-7 bg-bg-input border border-border-subtle rounded-md px-2 text-xs text-text-primary outline-none appearance-none"
              >
                {["All", "Citibank N.A.", "HSBC Bank PLC", "Barclays Bank PLC", "JPMorgan", "BNP Paribas SA"].map(v => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Suggested queries */}
        <div className="bg-bg-surface border border-border-subtle rounded-md p-4">
          <p className="text-[10px] text-text-muted uppercase tracking-widest font-medium mb-3">Suggested Queries</p>
          <div className="space-y-1.5">
            {suggestedQueries.map(q => (
              <button
                key={q}
                onClick={() => {
                  setActiveQuery(q);
                  if (queryRef.current) queryRef.current.value = q;
                }}
                className={cn(
                  "w-full text-left text-xs px-3 py-2 rounded-md border transition-colors leading-snug",
                  activeQuery === q
                    ? "bg-accent-tint border-accent-ghost text-accent-strong"
                    : "bg-bg-input border-border-subtle text-text-secondary hover:text-text-primary hover:border-border-dim"
                )}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 min-w-0 space-y-4">
        {/* Query input */}
        <div className="bg-bg-surface border border-border-subtle rounded-md p-3">
          <p className="text-[10px] text-text-muted font-mono mb-1.5">QUERY / OPS INTELLIGENCE ENGINE</p>
          <textarea
            ref={queryRef}
            defaultValue={activeQuery}
            onChange={e => setActiveQuery(e.target.value)}
            placeholder="Describe the operational pattern, failure sequence, or counterparty behaviour to investigate…"
            rows={2}
            className="w-full bg-bg-input border border-border-subtle rounded-md px-3 py-2 text-sm text-text-primary placeholder:text-text-muted outline-none focus:border-border-strong resize-none font-mono"
          />
          <div className="flex justify-end mt-2">
            <button
              onClick={() => runQuery(activeQuery)}
              disabled={loading || !activeQuery.trim()}
              className="h-8 px-4 bg-accent-strong hover:bg-accent-dim text-white text-xs font-medium rounded-md transition-colors flex items-center gap-2 disabled:opacity-40"
            >
              {loading ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
              Submit to Ops Intelligence
            </button>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="bg-bg-surface border border-border-subtle rounded-md p-8 flex flex-col items-center justify-center gap-3">
            <div className="w-5 h-5 border-2 border-accent-strong border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-text-muted font-mono">Running semantic analysis across corpus…</p>
            <p className="text-xs text-text-muted font-mono">Querying llama3.2 via Ollama — may take 15–30s</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-status-critical-dim border border-status-critical/30 rounded-md p-4">
            <p className="text-sm text-status-critical font-mono">{error}</p>
          </div>
        )}

        {/* Results */}
        <AnimatePresence>
          {result && !loading && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {/* Summary */}
              <div className="bg-bg-surface border border-border-subtle rounded-md p-4">
                <div className="flex items-center gap-2 mb-3 flex-wrap">
                  <p className="text-[10px] text-text-muted uppercase tracking-widest font-medium">Root Cause Summary</p>
                  {confidenceLabel && (
                    <span className={cn(
                      "text-[10px] font-mono border px-1.5 py-0.5 rounded",
                      confidenceLabel === "HIGH" ? "text-status-low bg-status-low-dim border-status-low/30" :
                      confidenceLabel === "MEDIUM" ? "text-status-high bg-status-high-dim border-status-high/30" :
                      "text-status-critical bg-status-critical-dim border-status-critical/30"
                    )}>
                      {Math.round(result.confidence_score * 100)}% confidence
                    </span>
                  )}
                  <span className="text-[10px] font-mono text-text-muted ml-auto flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {result.processing_time_ms}ms · {result.model_used}
                  </span>
                </div>
                <p className="text-sm text-text-secondary leading-relaxed">{result.summary}</p>
              </div>

              {/* Evidence */}
              {result.evidence.length > 0 && (
                <div className="bg-bg-surface border border-border-subtle rounded-md p-4">
                  <p className="text-[10px] text-text-muted uppercase tracking-widest font-medium mb-3">Evidence Corpus</p>
                  <div className="space-y-3">
                    {result.evidence.map((ev, i) => (
                      <motion.div
                        key={ev.id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.06, duration: 0.15 }}
                        className="flex gap-3 p-3 bg-bg-input border border-border-subtle rounded-md"
                      >
                        <span className="text-xs font-mono text-text-muted shrink-0 w-5">[{ev.id}]</span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <p className="text-xs font-medium text-text-primary truncate">{ev.title}</p>
                            <span className={cn("text-[10px] font-mono shrink-0", CONFIDENCE_COLORS[ev.confidence] ?? "text-text-muted")}>
                              {ev.confidence}
                            </span>
                          </div>
                          <p className="text-xs text-text-muted font-mono break-words">{ev.detail}</p>
                          {ev.timestamp && (
                            <p className="text-[10px] text-text-muted font-mono mt-1">
                              {new Date(ev.timestamp).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                            </p>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Historical comparison */}
              {result.similar_incidents.length > 0 && (
                <div className="bg-bg-surface border border-border-subtle rounded-md p-4">
                  <p className="text-[10px] text-text-muted uppercase tracking-widest font-medium mb-3">Historical Pattern Matches</p>
                  <table className="w-full">
                    <thead>
                      <tr>
                        <th className="text-left text-[10px] text-text-muted font-medium pb-2">Period</th>
                        <th className="text-left text-[10px] text-text-muted font-medium pb-2">Incidents</th>
                        <th className="text-left text-[10px] text-text-muted font-medium pb-2">Similarity</th>
                        <th className="text-left text-[10px] text-text-muted font-medium pb-2">Resolution</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle">
                      {result.similar_incidents.map(item => (
                        <tr key={item.period}>
                          <td className="py-2 pr-4 text-xs font-mono text-text-secondary">{item.period}</td>
                          <td className="py-2 pr-4 text-xs font-mono text-text-primary">{item.count}</td>
                          <td className="py-2 pr-4">
                            <div className="flex items-center gap-2">
                              <div className="w-16 h-1.5 bg-bg-overlay rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-accent-strong"
                                  style={{ width: `${Math.round(item.similarity * 100)}%` }}
                                />
                              </div>
                              <span className="text-xs font-mono text-text-secondary">
                                {Math.round(item.similarity * 100)}%
                              </span>
                            </div>
                          </td>
                          <td className="py-2 text-xs text-text-muted">{item.resolution}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Recommendation */}
              {result.recommendation && (
                <div className="bg-bg-surface border border-status-low/30 rounded-md p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-4 h-4 text-status-low" />
                    <p className="text-[10px] text-text-muted uppercase tracking-widest font-medium">Recommended Action</p>
                  </div>
                  <p className="text-sm text-text-secondary leading-relaxed">{result.recommendation}</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty state */}
        {!activeQuery && !loading && !result && !error && (
          <div className="bg-bg-surface border border-border-subtle rounded-md p-12 flex flex-col items-center justify-center text-center">
            <Info className="w-8 h-8 text-text-muted mb-3" />
            <p className="text-sm text-text-secondary mb-1">Select an analysis mode and submit a query</p>
            <p className="text-xs text-text-muted">Ops Intelligence runs semantic search across your break corpus and applies local LLM reasoning</p>
          </div>
        )}
      </div>
    </div>
  );
}
