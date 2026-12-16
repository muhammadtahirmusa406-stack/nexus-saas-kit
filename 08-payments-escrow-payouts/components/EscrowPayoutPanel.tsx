"use client";

import React, { useState } from "react";
import type { EscrowPayoutItem, SettlementAccount } from "../types/payouts";
import { formatCurrency } from "@/lib/core/formatters";
import { SurfaceCard, StatusBadge, ActionButton } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/ToastProvider";

interface EscrowPayoutPanelProps {
  account: SettlementAccount | null;
  payouts: EscrowPayoutItem[];
  onReleasePayout: (payoutId: string) => Promise<{ success: boolean; error?: string }>;
}

export function EscrowPayoutPanel({ account, payouts, onReleasePayout }: EscrowPayoutPanelProps) {
  const toast = useToast();
  const [releasingId, setReleasingId] = useState<string | null>(null);

  async function handleRelease(id: string) {
    setReleasingId(id);
    try {
      const res = await onReleasePayout(id);
      if (!res.success) {
        toast.error("Payout error", res.error || "Transfer failed.");
        return;
      }
      toast.success("Payout dispatched", "Funds released to settlement account.");
    } finally {
      setReleasingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <SurfaceCard>
        <div className="text-xs font-bold uppercase text-slate-400">Settlement Destination</div>
        {account ? (
          <div className="mt-1 text-sm font-bold text-slate-900">
            {account.accountName} • {account.bankName} ({account.accountNumber})
          </div>
        ) : (
          <div className="mt-1 text-sm text-amber-700">No settlement account verified yet.</div>
        )}
      </SurfaceCard>

      <div className="space-y-2">
        {payouts.map((p) => (
          <SurfaceCard key={p.id} className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-slate-400">{p.reference} • {p.schedule}</div>
              <div className="text-base font-extrabold text-slate-900">{formatCurrency(p.amount)}</div>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge tone={p.status === "paid" ? "success" : p.status === "failed" ? "danger" : "warning"}>
                {p.status}
              </StatusBadge>
              {p.status === "held_in_escrow" && (
                <ActionButton
                  type="button"
                  disabled={!account || releasingId === p.id}
                  onClick={() => handleRelease(p.id)}
                >
                  {releasingId === p.id ? "Releasing..." : "Release Funds"}
                </ActionButton>
              )}
            </div>
          </SurfaceCard>
        ))}
      </div>
    </div>
  );
}
