"use client";

import { Search, Upload, Circle } from "lucide-react";
import { usePathname } from "next/navigation";

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/incidents": "Incident Explorer",
  "/timeline": "Timeline Reconstruction",
  "/root-cause": "Root Cause Engine",
  "/reports": "Reports",
  "/settings": "Settings",
};

export function TopBar() {
  const pathname = usePathname();
  const title = pageTitles[pathname] ?? "Breakline";

  return (
    <header className="h-[48px] border-b border-border-subtle bg-bg-surface flex items-center px-5 gap-4 shrink-0">
      <div className="flex-1 min-w-0">
        <h1 className="text-md font-semibold text-text-primary truncate">{title}</h1>
      </div>

      {/* Search */}
      <div className="hidden md:flex items-center gap-2 bg-bg-input border border-border-subtle rounded-md px-3 h-7 w-56 text-text-muted text-sm">
        <Search className="w-3.5 h-3.5 shrink-0" />
        <span className="text-xs">Search ops...</span>
        <span className="ml-auto text-text-muted bg-bg-overlay border border-border-subtle px-1.5 py-0.5 rounded text-[10px]">⌘K</span>
      </div>

      {/* Status */}
      <div className="hidden lg:flex items-center gap-1.5 text-[10px] text-text-muted font-mono">
        <Circle className="w-2 h-2 fill-status-low text-status-low" />
        <span>PROD</span>
        <span className="text-border-dim mx-1">·</span>
        <span>Last sync: 14:32 UTC</span>
        <span className="text-border-dim mx-1">·</span>
        <span>2,847 incidents</span>
      </div>

      {/* Upload */}
      <button className="flex items-center gap-1.5 px-3 h-7 bg-accent-strong hover:bg-accent-dim text-white text-xs font-medium rounded-md transition-colors">
        <Upload className="w-3 h-3" />
        Upload
      </button>
    </header>
  );
}
