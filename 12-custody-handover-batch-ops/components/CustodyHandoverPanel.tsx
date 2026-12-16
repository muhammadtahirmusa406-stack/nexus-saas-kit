"use client";

import React, { useState } from "react";
import type { CustodyHandoverToken } from "../types/custody";
import { SurfaceCard, StatusBadge, ActionButton } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/ToastProvider";

interface CustodyHandoverPanelProps {
  token: CustodyHandoverToken;
  onVerifyPin: (recordId: string, pinCode: string) => Promise<{ success: boolean; error?: string }>;
}

export function CustodyHandoverPanel({ token, onVerifyPin }: CustodyHandoverPanelProps) {
  const toast = useToast();
  const [pinInput, setPinInput] = useState("");
  const [verifying, setVerifying] = useState(false);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!pinInput.trim()) return;
    setVerifying(true);
    try {
      const res = await onVerifyPin(token.recordId, pinInput.trim());
      if (!res.success) {
        toast.error("Invalid PIN", res.error || "Custody verification failed.");
        return;
      }
      toast.success("Handover Verified", `Chain of custody confirmed for ${token.reference}.`);
    } finally {
      setVerifying(false);
    }
  }

  return (
    <SurfaceCard className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs font-bold text-slate-400">Chain-of-Custody Verification</div>
          <h3 className="font-extrabold text-slate-900">{token.reference}</h3>
        </div>
        <StatusBadge tone={token.verifiedAt ? "success" : "warning"}>
          {token.verifiedAt ? "Verified" : "Pending Handover"}
        </StatusBadge>
      </div>

      {!token.verifiedAt && (
        <form onSubmit={handleVerify} className="flex gap-2">
          <input
            type="text"
            maxLength={6}
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="Enter 6-digit PIN"
            className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm tracking-widest font-mono"
          />
          <ActionButton type="submit" disabled={verifying}>
            {verifying ? "Checking..." : "Confirm Handover"}
          </ActionButton>
        </form>
      )}
    </SurfaceCard>
  );
}
