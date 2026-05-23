import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { Severity, IncidentStatus } from "./data";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function severityColor(severity: Severity): string {
  switch (severity) {
    case "CRITICAL": return "text-status-critical";
    case "HIGH": return "text-status-high";
    case "MEDIUM": return "text-status-medium";
    case "LOW": return "text-status-low";
  }
}

export function severityBgColor(severity: Severity): string {
  switch (severity) {
    case "CRITICAL": return "bg-status-critical-dim border-status-critical/30 text-status-critical";
    case "HIGH": return "bg-status-high-dim border-status-high/30 text-status-high";
    case "MEDIUM": return "bg-status-medium-dim border-status-medium/30 text-status-medium";
    case "LOW": return "bg-status-low-dim border-status-low/30 text-status-low";
  }
}

export function statusColor(status: IncidentStatus): string {
  switch (status) {
    case "OPEN": return "text-status-critical";
    case "ESCALATED": return "text-status-critical";
    case "ACKNOWLEDGED": return "text-status-high";
    case "IN_PROGRESS": return "text-accent-strong";
    case "MONITORING": return "text-status-medium";
    case "RESOLVED": return "text-status-low";
  }
}

export function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(amount);
}

export function formatTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }) + " UTC";
}

export function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function timeAgo(isoString: string): string {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const diffMins = Math.floor(Math.abs(diffMs) / 60000);
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return new Date(isoString).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

export function clusterStatusColor(status: string): string {
  switch (status) {
    case "ACTIVE": return "text-status-critical";
    case "STABLE": return "text-status-high";
    case "CLOSING": return "text-status-low";
    default: return "text-text-secondary";
  }
}
