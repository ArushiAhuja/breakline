import { cn, severityBgColor } from "@/lib/utils";
import { Severity } from "@/lib/data";

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium border",
        severityBgColor(severity)
      )}
    >
      {severity}
    </span>
  );
}
