"use client";

import { useState, useEffect } from "react";
import { ApiIncident, ApiNote, ApiAuditEntry, api } from "@/lib/api";
import { SeverityBadge } from "@/components/ui/severity-badge";
import { StatusBadge } from "@/components/ui/status-badge";
import { ScoreBar } from "@/components/ui/score-bar";
import { formatCurrency, timeAgo, cn } from "@/lib/utils";
import { X, ChevronDown, Send, User, Clock, AlertTriangle, FileText, History } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface IncidentDetailPanelProps {
  incident: ApiIncident;
  onClose: () => void;
  onUpdated?: (updated: ApiIncident) => void;
}

type PanelTab = "details" | "notes" | "audit";

export function IncidentDetailPanel({ incident, onClose, onUpdated }: IncidentDetailPanelProps) {
  const [tab, setTab] = useState<PanelTab>("details");
  const [notes, setNotes] = useState<ApiNote[]>([]);
  const [audit, setAudit] = useState<ApiAuditEntry[]>([]);
  const [similar, setSimilar] = useState<ApiIncident[]>([]);
  const [noteText, setNoteText] = useState("");
  const [noteType, setNoteType] = useState("NOTE");
  const [submittingNote, setSubmittingNote] = useState(false);
  const [escalateOpen, setEscalateOpen] = useState(false);
  const [escalateTo, setEscalateTo] = useState("OPS_SVP");
  const [escalateComment, setEscalateComment] = useState("");
  const [assignOwner, setAssignOwner] = useState(incident.owner ?? "");
  const [working, setWorking] = useState(false);

  useEffect(() => {
    setTab("details");
    setNotes([]);
    setAudit([]);
    setSimilar([]);
    setEscalateOpen(false);
    setNoteText("");

    api.incidents.similar(incident.id).then(setSimilar).catch(() => {});
  }, [incident.id]);

  useEffect(() => {
    if (tab === "notes" && notes.length === 0) {
      api.incidents.getNotes(incident.id).then(setNotes).catch(() => {});
    }
    if (tab === "audit" && audit.length === 0) {
      api.incidents.getAudit(incident.id).then(setAudit).catch(() => {});
    }
  }, [tab, incident.id]);

  async function handleAddNote() {
    if (!noteText.trim()) return;
    setSubmittingNote(true);
    try {
      const note = await api.incidents.addNote(incident.id, {
        content: noteText.trim(),
        author: "ops.analyst",
        note_type: noteType,
      });
      setNotes(prev => [...prev, note]);
      setNoteText("");
      if (audit.length > 0) {
        const updated = await api.incidents.getAudit(incident.id);
        setAudit(updated);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmittingNote(false);
    }
  }

  async function handleEscalate() {
    if (!escalateComment.trim()) return;
    setWorking(true);
    try {
      const updated = await api.incidents.escalate(incident.id, {
        escalate_to: escalateTo,
        comment: escalateComment,
      });
      onUpdated?.({ ...incident, ...updated });
      setEscalateOpen(false);
      setEscalateComment("");
      if (tab === "audit") {
        setAudit(await api.incidents.getAudit(incident.id));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setWorking(false);
    }
  }

  async function handleAssign() {
    if (!assignOwner.trim()) return;
    setWorking(true);
    try {
      await api.incidents.assign(incident.id, { owner: assignOwner });
      onUpdated?.({ ...incident, owner: assignOwner });
    } catch (e) {
      console.error(e);
    } finally {
      setWorking(false);
    }
  }

  async function handleResolve() {
    const notes = prompt("Resolution notes (required):");
    if (!notes?.trim()) return;
    setWorking(true);
    try {
      const updated = await api.incidents.resolve(incident.id, {
        resolution_notes: notes,
        actor: "ops.analyst",
      });
      onUpdated?.({ ...incident, ...updated });
    } catch (e) {
      console.error(e);
    } finally {
      setWorking(false);
    }
  }

  const canEscalate = !["ESCALATED", "RESOLVED"].includes(incident.status);
  const canResolve = !["RESOLVED"].includes(incident.status);

  return (
    <motion.div
      initial={{ x: 20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 20, opacity: 0 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      className="w-full h-full bg-bg-surface flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-start justify-between p-4 border-b border-border-subtle shrink-0">
        <div className="min-w-0">
          <p className="text-xs font-mono text-text-muted mb-1">{incident.id}</p>
          <h3 className="text-sm font-semibold text-text-primary leading-snug">{incident.title}</h3>
        </div>
        <button onClick={onClose} className="text-text-muted hover:text-text-primary transition-colors ml-3 shrink-0 mt-0.5">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tab bar */}
      <div className="flex border-b border-border-subtle shrink-0">
        {(["details", "notes", "audit"] as PanelTab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "flex-1 py-2 text-[11px] font-medium transition-colors capitalize",
              tab === t
                ? "text-text-primary border-b-2 border-accent-strong -mb-px"
                : "text-text-muted hover:text-text-secondary"
            )}
          >
            {t === "notes" ? "Analyst Notes" : t === "audit" ? "Audit Trail" : "Details"}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {tab === "details" && (
            <motion.div
              key="details"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1 }}
              className="p-4 space-y-4"
            >
              {/* Status row */}
              <div className="flex flex-wrap items-center gap-2">
                <SeverityBadge severity={incident.severity as "CRITICAL" | "HIGH" | "MEDIUM" | "LOW"} />
                <StatusBadge status={incident.status as "OPEN" | "ACKNOWLEDGED" | "IN_PROGRESS" | "ESCALATED" | "RESOLVED" | "MONITORING"} />
                {incident.cluster_id && (
                  <span className="text-[10px] font-mono text-accent-strong bg-accent-tint border border-accent-ghost px-1.5 py-0.5 rounded">
                    {incident.cluster_id}
                  </span>
                )}
                {incident.is_anomaly && (
                  <span className="text-[10px] font-mono text-status-high bg-status-high-dim border border-status-high/30 px-1.5 py-0.5 rounded flex items-center gap-1">
                    <AlertTriangle className="w-2.5 h-2.5" /> ANOMALY
                  </span>
                )}
              </div>

              {/* Ownership */}
              <div>
                <p className="text-[10px] text-text-muted uppercase tracking-widest font-medium mb-2">Assignment</p>
                <div className="flex gap-2 items-center">
                  <div className="flex items-center gap-2 bg-bg-input border border-border-subtle rounded-md px-2 h-7 flex-1">
                    <User className="w-3 h-3 text-text-muted shrink-0" />
                    <input
                      value={assignOwner}
                      onChange={e => setAssignOwner(e.target.value)}
                      placeholder="Assign analyst…"
                      className="bg-transparent text-xs text-text-primary placeholder:text-text-muted outline-none flex-1 min-w-0 font-mono"
                    />
                  </div>
                  <button
                    onClick={handleAssign}
                    disabled={working || !assignOwner.trim()}
                    className="h-7 px-3 bg-bg-overlay border border-border-subtle text-xs text-text-primary rounded-md transition-colors hover:border-border-dim disabled:opacity-40"
                  >
                    Assign
                  </button>
                </div>
              </div>

              {/* Metadata */}
              <div>
                <p className="text-[10px] text-text-muted uppercase tracking-widest font-medium mb-2">Settlement Details</p>
                <div className="space-y-1.5">
                  {[
                    ["Counterparty", incident.counterparty],
                    ["Asset Class", incident.asset_class],
                    ["Instrument", incident.instrument ?? "—"],
                    ["Currency", incident.currency ?? "—"],
                    ["Notional", incident.amount ? formatCurrency(incident.amount, incident.currency ?? "USD") : "—"],
                    ["Settle Date", incident.settle_date ?? "—"],
                    ["Break Code", incident.failure_type],
                    ["Trade Ref", incident.trade_ref ?? "—"],
                    ["Created", timeAgo(incident.created_at)],
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-start gap-2">
                      <span className="text-[10px] text-text-muted font-mono w-24 shrink-0 pt-0.5">{label}</span>
                      <span className="text-xs text-text-primary font-mono">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recurrence */}
              <div>
                <p className="text-[10px] text-text-muted uppercase tracking-widest font-medium mb-2">
                  Recurrence Index
                </p>
                <div className="flex items-center gap-3">
                  <ScoreBar score={incident.recurrence_score} />
                  <span className="text-[10px] text-text-muted font-mono">
                    {incident.recurrence_score >= 7 ? "High recurrence — escalate pattern review" :
                     incident.recurrence_score >= 4 ? "Moderate — monitor closely" :
                     "Low — isolated event"}
                  </span>
                </div>
              </div>

              {/* Probable cause */}
              <div>
                <p className="text-[10px] text-text-muted uppercase tracking-widest font-medium mb-2">Probable Cause</p>
                <p className="text-xs text-text-secondary leading-relaxed bg-mono-bg border border-border-subtle rounded-md p-3 font-mono">
                  {incident.probable_cause ?? "No probable cause identified"}
                </p>
              </div>

              {/* Escalation details */}
              {incident.status === "ESCALATED" && incident.escalated_to && (
                <div>
                  <p className="text-[10px] text-text-muted uppercase tracking-widest font-medium mb-2">Escalation</p>
                  <div className="bg-status-critical-dim border border-status-critical/20 rounded-md p-3 space-y-1">
                    <p className="text-xs text-text-secondary font-mono">
                      Escalated to: <span className="text-text-primary">{incident.escalated_to}</span>
                    </p>
                    {incident.escalation_comment && (
                      <p className="text-xs text-text-muted">{incident.escalation_comment}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Similar incidents */}
              {similar.length > 0 && (
                <div>
                  <p className="text-[10px] text-text-muted uppercase tracking-widest font-medium mb-2">
                    Similar Breaks ({similar.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {similar.map(s => (
                      <span
                        key={s.id}
                        className="text-xs font-mono text-accent-strong bg-accent-tint border border-accent-ghost px-2 py-1 rounded cursor-pointer hover:bg-accent-ghost transition-colors"
                        title={s.title}
                      >
                        {s.id}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Escalate form */}
              <AnimatePresence>
                {escalateOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="overflow-hidden"
                  >
                    <div className="bg-status-critical-dim border border-status-critical/20 rounded-md p-3 space-y-2">
                      <p className="text-[10px] font-mono text-status-critical uppercase tracking-widest">Escalate Incident</p>
                      <div>
                        <label className="text-[10px] text-text-muted mb-1 block">Escalate To</label>
                        <select
                          value={escalateTo}
                          onChange={e => setEscalateTo(e.target.value)}
                          className="w-full h-7 bg-bg-input border border-border-subtle rounded-md px-2 text-xs text-text-primary outline-none appearance-none font-mono"
                        >
                          <option value="OPS_SVP">Ops SVP</option>
                          <option value="HEAD_OF_SETTLEMENT">Head of Settlement</option>
                          <option value="RISK_COMMITTEE">Risk Committee</option>
                          <option value="OPS_DIRECTOR">Ops Director</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] text-text-muted mb-1 block">Escalation Reason</label>
                        <textarea
                          value={escalateComment}
                          onChange={e => setEscalateComment(e.target.value)}
                          placeholder="Document escalation rationale…"
                          rows={3}
                          className="w-full bg-bg-input border border-border-subtle rounded-md px-2 py-1.5 text-xs text-text-primary placeholder:text-text-muted outline-none resize-none font-mono"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setEscalateOpen(false)}
                          className="flex-1 h-7 bg-bg-overlay border border-border-subtle text-xs text-text-muted rounded-md transition-colors hover:text-text-primary"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleEscalate}
                          disabled={working || !escalateComment.trim()}
                          className="flex-1 h-7 bg-status-critical text-white text-xs rounded-md transition-colors hover:opacity-90 disabled:opacity-40"
                        >
                          Escalate
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {tab === "notes" && (
            <motion.div
              key="notes"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1 }}
              className="p-4 space-y-3"
            >
              {notes.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="w-6 h-6 text-text-muted mx-auto mb-2" />
                  <p className="text-xs text-text-muted">No analyst notes yet</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {notes.map(note => (
                    <div key={note.id} className="bg-bg-input border border-border-subtle rounded-md p-3">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className={cn(
                          "text-[9px] font-mono border rounded px-1.5 py-0.5",
                          note.note_type === "ACTION" ? "text-status-high bg-status-high-dim border-status-high/30" :
                          note.note_type === "FINDING" ? "text-accent-strong bg-accent-tint border-accent-ghost" :
                          "text-text-muted bg-bg-overlay border-border-subtle"
                        )}>
                          {note.note_type}
                        </span>
                        <span className="text-[10px] font-mono text-text-muted">{note.author}</span>
                        <span className="text-[10px] font-mono text-text-muted ml-auto">{timeAgo(note.created_at)}</span>
                      </div>
                      <p className="text-xs text-text-secondary leading-relaxed">{note.content}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Add note */}
              <div className="border-t border-border-subtle pt-3 space-y-2">
                <div className="flex gap-2">
                  <select
                    value={noteType}
                    onChange={e => setNoteType(e.target.value)}
                    className="h-7 px-2 bg-bg-input border border-border-subtle rounded-md text-[11px] text-text-primary outline-none appearance-none font-mono"
                  >
                    <option value="NOTE">NOTE</option>
                    <option value="ACTION">ACTION</option>
                    <option value="FINDING">FINDING</option>
                  </select>
                </div>
                <textarea
                  value={noteText}
                  onChange={e => setNoteText(e.target.value)}
                  placeholder="Add analyst note…"
                  rows={3}
                  className="w-full bg-bg-input border border-border-subtle rounded-md px-3 py-2 text-xs text-text-primary placeholder:text-text-muted outline-none resize-none focus:border-border-strong"
                />
                <button
                  onClick={handleAddNote}
                  disabled={submittingNote || !noteText.trim()}
                  className="w-full h-8 bg-accent-strong hover:bg-accent-dim text-white text-xs font-medium rounded-md transition-colors flex items-center justify-center gap-2 disabled:opacity-40"
                >
                  <Send className="w-3 h-3" />
                  Post Note
                </button>
              </div>
            </motion.div>
          )}

          {tab === "audit" && (
            <motion.div
              key="audit"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1 }}
              className="p-4"
            >
              {audit.length === 0 ? (
                <div className="text-center py-8">
                  <History className="w-6 h-6 text-text-muted mx-auto mb-2" />
                  <p className="text-xs text-text-muted">No audit events recorded</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {audit.map(entry => (
                    <div key={entry.id} className="flex gap-3 relative">
                      <div className="flex flex-col items-center">
                        <div className="w-1.5 h-1.5 rounded-full bg-border-dim shrink-0 mt-1.5" />
                      </div>
                      <div className="pb-3 min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-[10px] font-mono text-text-primary font-medium">{entry.action}</span>
                          <span className="text-[10px] font-mono text-text-muted">{entry.actor}</span>
                          <span className="text-[10px] font-mono text-text-muted ml-auto">
                            <Clock className="w-2.5 h-2.5 inline mr-1" />
                            {timeAgo(entry.created_at)}
                          </span>
                        </div>
                        {entry.comment && (
                          <p className="text-xs text-text-secondary">{entry.comment}</p>
                        )}
                        {(entry.old_value || entry.new_value) && (
                          <p className="text-[10px] font-mono text-text-muted mt-0.5">
                            {entry.old_value && <span className="text-status-critical">{entry.old_value}</span>}
                            {entry.old_value && entry.new_value && <span className="text-text-muted"> → </span>}
                            {entry.new_value && <span className="text-status-low">{entry.new_value}</span>}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer actions */}
      <div className="p-4 border-t border-border-subtle shrink-0 space-y-2">
        <div className="flex gap-2">
          {canEscalate && (
            <button
              onClick={() => setEscalateOpen(!escalateOpen)}
              className={cn(
                "flex-1 h-8 border text-xs rounded-md transition-colors font-medium",
                escalateOpen
                  ? "bg-status-critical-dim border-status-critical/30 text-status-critical"
                  : "bg-bg-overlay border-border-subtle text-text-primary hover:border-border-dim"
              )}
            >
              <AlertTriangle className="w-3 h-3 inline mr-1.5" />
              Escalate
            </button>
          )}
          {canResolve && (
            <button
              onClick={handleResolve}
              disabled={working}
              className="flex-1 h-8 bg-accent-strong hover:bg-accent-dim text-white text-xs rounded-md transition-colors font-medium disabled:opacity-40"
            >
              Mark Resolved
            </button>
          )}
        </div>
        <div className="flex gap-2">
          <ChevronDown className="w-3 h-3 text-text-muted self-center" />
          <span className="text-[10px] text-text-muted font-mono">
            {incident.owner ? `Owner: ${incident.owner}` : "Unassigned"}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
