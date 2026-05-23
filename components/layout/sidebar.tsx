"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Table2,
  GitBranch,
  Brain,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/incidents", label: "Incidents", icon: Table2 },
  { href: "/timeline", label: "Timeline", icon: GitBranch },
  { href: "/root-cause", label: "Root Cause", icon: Brain },
  { href: "/reports", label: "Reports", icon: FileText },
];

const bottomItems = [
  { href: "/settings", label: "Settings", icon: Settings },
];

interface SidebarProps {
  expanded: boolean;
  onToggle: () => void;
}

export function Sidebar({ expanded, onToggle }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "flex flex-col bg-bg-surface border-r border-border-subtle transition-all duration-200 ease-in-out shrink-0",
        expanded ? "w-[200px]" : "w-[56px]"
      )}
    >
      {/* Logo */}
      <div className="flex items-center h-[48px] border-b border-border-subtle px-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-sm bg-accent-strong flex items-center justify-center shrink-0">
            <AlertTriangle className="w-3.5 h-3.5 text-white" />
          </div>
          {expanded && (
            <span className="text-md font-semibold text-text-primary tracking-tight truncate">
              Breakline
            </span>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-2 overflow-y-auto overflow-x-hidden">
        <ul className="space-y-0.5 px-2">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={cn(
                    "flex items-center gap-2.5 px-2 py-2 rounded-md text-sm transition-colors duration-100",
                    active
                      ? "bg-accent-tint text-accent-strong font-medium"
                      : "text-text-secondary hover:text-text-primary hover:bg-bg-overlay"
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {expanded && <span className="truncate">{label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom section */}
      <div className="border-t border-border-subtle py-2">
        <ul className="space-y-0.5 px-2">
          {bottomItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={cn(
                    "flex items-center gap-2.5 px-2 py-2 rounded-md text-sm transition-colors duration-100",
                    active
                      ? "bg-accent-tint text-accent-strong font-medium"
                      : "text-text-secondary hover:text-text-primary hover:bg-bg-overlay"
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {expanded && <span className="truncate">{label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* User */}
        <div className="px-2 mt-1">
          <div className={cn(
            "flex items-center gap-2 px-2 py-2 rounded-md",
            expanded ? "hover:bg-bg-overlay cursor-pointer" : ""
          )}>
            <div className="w-6 h-6 rounded-full bg-accent-dim flex items-center justify-center shrink-0 text-[10px] font-semibold text-white">
              AA
            </div>
            {expanded && (
              <div className="min-w-0">
                <p className="text-xs font-medium text-text-primary truncate">A. Ahuja</p>
                <p className="text-[10px] text-text-muted truncate">Ops Analyst</p>
              </div>
            )}
          </div>
        </div>

        {/* Toggle */}
        <div className="px-2 mt-1">
          <button
            onClick={onToggle}
            className="flex items-center gap-2.5 px-2 py-2 rounded-md text-text-muted hover:text-text-secondary hover:bg-bg-overlay w-full transition-colors text-sm"
          >
            {expanded ? (
              <ChevronLeft className="w-4 h-4 shrink-0" />
            ) : (
              <ChevronRight className="w-4 h-4 shrink-0" />
            )}
            {expanded && <span>Collapse</span>}
          </button>
        </div>
      </div>
    </aside>
  );
}
