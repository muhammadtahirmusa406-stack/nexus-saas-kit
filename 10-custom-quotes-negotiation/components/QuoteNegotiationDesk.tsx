"use client";

import React, { useState } from "react";
import type { QuoteLineItem, QuoteNegotiationThread } from "../types/quotes";
import { formatCurrency } from "@/lib/core/formatters";
import { SurfaceCard, StatusBadge, ActionButton } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/ToastProvider";

interface QuoteNegotiationDeskProps {
  thread: QuoteNegotiationThread;
  onSendQuote: (baseAmount: number, addOns: QuoteLineItem[]) => Promise<{ success: boolean; error?: string }>;
}

export function QuoteNegotiationDesk({ thread, onSendQuote }: QuoteNegotiationDeskProps) {
  const toast = useToast();
  const [baseAmount, setBaseAmount] = useState(thread.baseAmount);
  const [addOns, setAddOns] = useState<QuoteLineItem[]>(thread.addOns);
  const [newLabel, setNewLabel] = useState("");
  const [newCost, setNewCost] = useState(0);
  const [saving, setSaving] = useState(false);

  const grandTotal = baseAmount + addOns.reduce((sum, item) => sum + item.amount, 0);

  function handleAddLine() {
    if (!newLabel.trim() || newCost <= 0) return;
    setAddOns((prev) => [...prev, { id: `addon-${Date.now()}`, label: newLabel.trim(), amount: newCost }]);
    setNewLabel("");
    setNewCost(0);
  }

  async function handlePublish() {
    setSaving(true);
    try {
      const res = await onSendQuote(baseAmount, addOns);
      if (!res.success) {
        toast.error("Failed to send quote", res.error || "Please try again.");
        return;
      }
      toast.success("Quote sent", `Total: ${formatCurrency(grandTotal)}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <SurfaceCard className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs font-bold text-slate-400">{thread.reference}</div>
          <h3 className="font-extrabold text-slate-900">{thread.customerName}</h3>
        </div>
        <StatusBadge>{thread.status}</StatusBadge>
      </div>

      <label className="block text-xs font-bold text-slate-600">
        Base Fee
        <input
          type="number"
          value={baseAmount}
          onChange={(e) => setBaseAmount(Number(e.target.value) || 0)}
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
      </label>

      <div className="space-y-2">
        {addOns.map((a) => (
          <div key={a.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
            <span className="font-semibold text-slate-800">{a.label}</span>
            <span className="font-bold text-slate-900">{formatCurrency(a.amount)}</span>
          </div>
        ))}
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Add-on description"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
          />
          <input
            type="number"
            placeholder="Amount"
            value={newCost || ""}
            onChange={(e) => setNewCost(Number(e.target.value) || 0)}
            className="w-28 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
          />
          <button
            type="button"
            onClick={handleAddLine}
            className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-800"
          >
            + Add
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="text-sm font-bold text-slate-700">Proposed Total</span>
        <span className="text-lg font-extrabold text-slate-900">{formatCurrency(grandTotal)}</span>
      </div>

      <ActionButton type="button" disabled={saving} onClick={handlePublish} className="w-full">
        {saving ? "Sending..." : "Send Formal Quote"}
      </ActionButton>
    </SurfaceCard>
  );
}
