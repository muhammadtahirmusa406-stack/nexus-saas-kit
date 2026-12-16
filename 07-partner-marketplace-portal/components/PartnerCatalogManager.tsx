"use client";

import React, { useState } from "react";
import type { PartnerAccount, PartnerListing } from "../types/partner";
import { formatCurrency } from "@/lib/core/formatters";
import { SurfaceCard, StatusBadge, ActionButton } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/ToastProvider";

interface PartnerCatalogManagerProps {
  partner: PartnerAccount;
  listings: PartnerListing[];
  onBulkToggleAvailability: (ids: string[], isAvailable: boolean) => Promise<{ success: boolean; error?: string }>;
}

export function PartnerCatalogManager({
  partner,
  listings,
  onBulkToggleAvailability,
}: PartnerCatalogManagerProps) {
  const toast = useToast();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  function toggleOne(id: string) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function handleBulkAction(isAvailable: boolean) {
    if (selectedIds.length === 0) return;
    setBusy(true);
    try {
      const res = await onBulkToggleAvailability(selectedIds, isAvailable);
      if (!res.success) {
        toast.error("Update failed", res.error || "Could not update selected listings.");
        return;
      }
      toast.success("Catalog updated", `Updated ${selectedIds.length} listing(s).`);
      setSelectedIds([]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <SurfaceCard className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase text-slate-400">{partner.partnerTrack}</div>
          <h2 className="text-lg font-extrabold text-slate-900">{partner.businessName}</h2>
        </div>
        <StatusBadge tone={partner.status === "approved" ? "success" : "warning"}>{partner.status}</StatusBadge>
      </SurfaceCard>

      {selectedIds.length > 0 && (
        <SurfaceCard className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 text-white">
          <span className="text-sm font-bold">{selectedIds.length} selected</span>
          <div className="flex gap-2">
            <ActionButton
              type="button"
              disabled={busy}
              onClick={() => handleBulkAction(true)}
              className="bg-emerald-600 hover:bg-emerald-500"
            >
              Mark Active
            </ActionButton>
            <ActionButton
              type="button"
              disabled={busy}
              onClick={() => handleBulkAction(false)}
              className="bg-amber-600 hover:bg-amber-500"
            >
              Pause Listings
            </ActionButton>
          </div>
        </SurfaceCard>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {listings.map((item) => {
          const checked = selectedIds.includes(item.id);
          return (
            <SurfaceCard key={item.id} className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-500 cursor-pointer">
                  <input type="checkbox" checked={checked} onChange={() => toggleOne(item.id)} />
                  {item.skuCode}
                </label>
                <StatusBadge tone={item.isAvailable ? "success" : "neutral"}>
                  {item.isAvailable ? "Active" : "Paused"}
                </StatusBadge>
              </div>
              <div className="font-bold text-slate-900">{item.title}</div>
              <div className="text-sm font-extrabold text-slate-700">{formatCurrency(item.price)}</div>
            </SurfaceCard>
          );
        })}
      </div>
    </div>
  );
}
