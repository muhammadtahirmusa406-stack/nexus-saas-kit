"use client";

import React, { useState } from "react";
import type { PublicTrackingRecord } from "../types/tracking";
import { formatCurrency } from "@/lib/core/formatters";
import { SurfaceCard, StatusBadge, ActionButton } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/ToastProvider";

interface PublicStatusTrackerProps {
  onLookup: (query: string) => Promise<PublicTrackingRecord | null>;
}

export function PublicStatusTracker({ onLookup }: PublicStatusTrackerProps) {
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [record, setRecord] = useState<PublicTrackingRecord | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      const found = await onLookup(query.trim());
      if (!found) {
        toast.error("Not found", "No matching record found for that reference or contact.");
        setRecord(null);
        return;
      }
      setRecord(found);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <SurfaceCard>
        <form onSubmit={handleSearch} className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter reference code or phone/email..."
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
          <ActionButton type="submit" disabled={loading}>
            {loading ? "Searching..." : "Track Status"}
          </ActionButton>
        </form>
      </SurfaceCard>

      {record && (
        <SurfaceCard className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-slate-400">Reference</div>
              <div className="text-lg font-extrabold text-slate-900">{record.reference}</div>
            </div>
            <StatusBadge tone="success">{record.status}</StatusBadge>
          </div>

          <div className="space-y-2 border-l-2 border-slate-200 pl-4">
            {record.milestones.map((m, i) => (
              <div key={i} className="text-sm">
                <span className={m.completed ? "font-bold text-slate-900" : "text-slate-400"}>
                  {m.completed ? "✓ " : "○ "}
                  {m.label}
                </span>
                {m.timestamp && <span className="ml-2 text-xs text-slate-400">{m.timestamp}</span>}
              </div>
            ))}
          </div>

          <div className="flex justify-between border-t border-slate-100 pt-3 text-sm">
            <span className="text-slate-500">Balance Remaining</span>
            <span className="font-extrabold text-slate-900">
              {formatCurrency(Math.max(0, record.totalAmount - record.amountPaid))}
            </span>
          </div>
        </SurfaceCard>
      )}
    </div>
  );
}
