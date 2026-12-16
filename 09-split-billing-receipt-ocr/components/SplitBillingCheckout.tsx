"use client";

import React from "react";
import type { SplitPaymentPlan } from "../types/billing";
import { formatCurrency } from "@/lib/core/formatters";
import { SurfaceCard, StatusBadge, ActionButton } from "@/components/ui/primitives";

interface SplitBillingCheckoutProps {
  plan: SplitPaymentPlan;
  onPayNow: (amountDueNow: number) => void;
}

export function SplitBillingCheckout({ plan, onPayNow }: SplitBillingCheckoutProps) {
  const upfrontDue =
    plan.planCode === "DEPOSIT_SPLIT"
      ? Math.round((plan.totalAmount * plan.upfrontPercent) / 100)
      : plan.totalAmount;
  const remaining = Math.max(0, plan.totalAmount - plan.amountPaid);
  const dueNow = plan.amountPaid === 0 ? upfrontDue : remaining;

  return (
    <SurfaceCard className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-extrabold text-slate-900">Payment Schedule</h3>
        <StatusBadge tone="warning">
          {plan.planCode === "DEPOSIT_SPLIT"
            ? `${plan.upfrontPercent}% / ${plan.balancePercent}% Split`
            : "100% Upfront"}
        </StatusBadge>
      </div>

      <div className="space-y-1.5 text-sm">
        <div className="flex justify-between">
          <span className="text-slate-500">Total Contract Value</span>
          <span className="font-bold text-slate-900">{formatCurrency(plan.totalAmount)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Already Settled</span>
          <span className="font-semibold text-emerald-700">{formatCurrency(plan.amountPaid)}</span>
        </div>
        <div className="flex justify-between border-t border-slate-100 pt-2 text-base">
          <span className="font-bold text-slate-900">Due Now</span>
          <span className="font-extrabold text-slate-900">{formatCurrency(dueNow)}</span>
        </div>
      </div>

      {dueNow > 0 && (
        <ActionButton type="button" onClick={() => onPayNow(dueNow)} className="w-full">
          Pay {formatCurrency(dueNow)}
        </ActionButton>
      )}
    </SurfaceCard>
  );
}
