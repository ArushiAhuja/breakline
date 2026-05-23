import { ApiIncident } from "@/lib/api";
import { SeverityBadge } from "@/components/ui/severity-badge";
import { timeAgo } from "@/lib/utils";
import Link from "next/link";

export function IncidentFeed({ incidents }: { incidents: ApiIncident[] }) {
  return (
    <div className="bg-bg-surface border border-border-subtle rounded-md p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-medium text-text-primary">Recent Breaks</p>
        <Link href="/incidents" className="text-[10px] text-accent-strong hover:text-white font-medium transition-colors">
          All →
        </Link>
      </div>
      <table className="w-full">
        <thead>
          <tr>
            <th className="text-left text-[10px] text-text-muted uppercase tracking-widest font-medium pb-2">Ref</th>
            <th className="text-left text-[10px] text-text-muted uppercase tracking-widest font-medium pb-2">Break Code</th>
            <th className="text-left text-[10px] text-text-muted uppercase tracking-widest font-medium pb-2 hidden md:table-cell">Counterparty</th>
            <th className="text-left text-[10px] text-text-muted uppercase tracking-widest font-medium pb-2">Sev</th>
            <th className="text-right text-[10px] text-text-muted uppercase tracking-widest font-medium pb-2">Age</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-subtle">
          {incidents.slice(0, 8).map(inc => (
            <tr key={inc.id} className="hover:bg-bg-elevated cursor-pointer group transition-colors">
              <td className="py-2 pr-3">
                <span className="text-xs font-mono text-text-secondary group-hover:text-text-primary transition-colors">
                  {inc.id}
                </span>
              </td>
              <td className="py-2 pr-3">
                <span className="text-xs font-mono text-text-muted truncate max-w-[120px] block">
                  {inc.failure_type}
                </span>
              </td>
              <td className="py-2 pr-3 hidden md:table-cell">
                <span className="text-xs text-text-secondary truncate max-w-[100px] block">
                  {inc.counterparty.split(" ").slice(0, 2).join(" ")}
                </span>
              </td>
              <td className="py-2 pr-3">
                <SeverityBadge severity={inc.severity as "CRITICAL" | "HIGH" | "MEDIUM" | "LOW"} />
              </td>
              <td className="py-2 text-right">
                <span className="text-[10px] font-mono text-text-muted">
                  {timeAgo(inc.created_at)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
