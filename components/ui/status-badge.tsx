import { cn, statusColor } from "@/lib/utils";
import { IncidentStatus } from "@/lib/data";

export function StatusBadge({ status }: { status: IncidentStatus }) {
  return (
    <span className={cn("text-[10px] font-mono font-medium", statusColor(status))}>
      {status.replace("_", " ")}
    </span>
  );
}
