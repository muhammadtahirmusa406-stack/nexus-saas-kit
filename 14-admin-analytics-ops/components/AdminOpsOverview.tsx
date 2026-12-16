"use client";

import React from "react";
import type { AuditLogEntry, KpiMetricCard } from "../types/analytics";
import { SurfaceCard, StatusBadge } from "@/components/ui/primitives";

interface AdminOpsOverviewProps {
  metrics: KpiMetricCard[];
  recentLogs: AuditLogEntry[];
}

export function AdminOpsOverview({ metrics, recentLogs }: AdminOpsOverviewProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <SurfaceCard key={m.id} className="space-y-1">
            <div className="text-xs font-bold uppercase text-slate-400">{m.label}</div>
            <div className="text-2xl font-extrabold text-slate-900">{m.value}</div>
            {typeof m.deltaPercent === "number" && (
              <StatusBadge tone={m.deltaPercent >= 0 ? "success" : "danger"}>
                {m.deltaPercent >= 0 ? `+${m.deltaPercent}%` : `${m.deltaPercent}%`}
              </StatusBadge>
            )}
          </SurfaceCard>
        ))}
      </div>

      <SurfaceCard className="space-y-3">
        <h3 className="text-sm font-extrabold uppercase text-slate-600">Recent System Activity</h3>
        {recentLogs.length === 0 ? (
          <div className="text-xs text-slate-400">No audit entries recorded yet.</div>
        ) : (
          <div className="divide-y divide-slate-100 text-xs">
            {recentLogs.map((log) => (
              <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <span className="font-bold text-slate-900">{log.action}</span>{" "}
                  <span className="text-slate-500">
                    on {log.entityType} ({log.entityId})
                  </span>
                </div>
                <span className="text-slate-400">{log.createdAt}</span>
              </div>
            ))}
          </div>
        )}
      </SurfaceCard>
    </div>
  );
}
