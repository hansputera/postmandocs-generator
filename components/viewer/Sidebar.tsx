"use client";

import { useMemo } from "react";
import { ProcessedEndpoint } from "@/types/postman";
import { cn } from "@/lib/utils";

interface SidebarProps {
  endpoints: ProcessedEndpoint[];
  selectedEndpoint: ProcessedEndpoint | null;
  onSelectEndpoint: (endpoint: ProcessedEndpoint) => void;
}

const METHOD_COLORS: Record<string, string> = {
  GET: "text-blue-500",
  POST: "text-green-500",
  PUT: "text-orange-500",
  PATCH: "text-amber-500",
  DELETE: "text-red-500",
  HEAD: "text-gray-500",
  OPTIONS: "text-purple-500",
};

export default function Sidebar({
  endpoints,
  selectedEndpoint,
  onSelectEndpoint,
}: SidebarProps) {
  // Group endpoints by folder
  const groupedEndpoints = useMemo(() => {
    const groups: Record<string, ProcessedEndpoint[]> = {};

    for (const endpoint of endpoints) {
      const folder = endpoint.parentFolder || "Other";
      if (!groups[folder]) {
        groups[folder] = [];
      }
      groups[folder].push(endpoint);
    }

    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [endpoints]);

  return (
    <nav className="flex flex-col">
      {groupedEndpoints.map(([folder, folderEndpoints]) => (
        <div key={folder} className="py-4 px-4 border-b border-border">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            {folder}
          </div>
          <div className="space-y-1">
            {folderEndpoints.map((endpoint) => (
              <button
                key={endpoint.id}
                onClick={() => onSelectEndpoint(endpoint)}
                className={cn(
                  "w-full text-left px-3 py-2 rounded text-sm transition-colors",
                  selectedEndpoint?.id === endpoint.id
                    ? "bg-accent/20 text-accent font-medium"
                    : "text-sidebar-foreground hover:bg-sidebar-accent",
                )}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={cn(
                      "font-mono text-xs font-bold",
                      METHOD_COLORS[endpoint.method] || "text-gray-500",
                    )}
                  >
                    {endpoint.method}
                  </span>
                </div>
                <div className="text-xs line-clamp-2">{endpoint.name}</div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}
