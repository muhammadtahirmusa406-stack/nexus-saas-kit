"use client";

import React, { useMemo, useState } from "react";
import type { WizardItemOption, WizardStepConfig } from "../types/wizard";
import { formatCurrency } from "@/lib/core/formatters";
import { useMobileBackState } from "@/hooks/use-mobile-back-nav";
import { SurfaceCard, ActionButton } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/ToastProvider";

interface ProgressiveStepWizardProps {
  steps: WizardStepConfig[];
  options: WizardItemOption[];
  currencySymbol?: string;
  onSubmitOrder: (payload: {
    selectedOption: WizardItemOption;
    quantity: number;
    customerName: string;
    customerContact: string;
    notes: string;
    totalAmount: number;
  }) => Promise<{ success: boolean; reference?: string; error?: string }>;
}

export function ProgressiveStepWizard({
  steps,
  options,
  currencySymbol = "₦",
  onSubmitOrder,
}: ProgressiveStepWizardProps) {
  const toast = useToast();
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string>(options[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState("");
  const [customerContact, setCustomerContact] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useMobileBackState(stepIndex, setStepIndex, 0, "progressive-wizard-step");

  const selectedOption = useMemo(
    () => options.find((o) => o.id === selectedId) ?? options[0] ?? null,
    [options, selectedId]
  );

  const totalAmount = (selectedOption?.unitPrice ?? 0) * Math.max(1, quantity);

  async function handleComplete() {
    if (!selectedOption) return;
    if (!customerName.trim() || !customerContact.trim()) {
      toast.error("Missing details", "Please enter a contact name and phone/email.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await onSubmitOrder({
        selectedOption,
        quantity,
        customerName: customerName.trim(),
        customerContact: customerContact.trim(),
        notes: notes.trim(),
        totalAmount,
      });
      if (!res.success) {
        toast.error("Submission failed", res.error || "Unable to complete request.");
        return;
      }
      toast.success("Submitted", res.reference ? `Reference: ${res.reference}` : "Your request has been recorded.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SurfaceCard className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-4">
        {steps.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => idx <= stepIndex && setStepIndex(idx)}
            className={`rounded-full px-3 py-1 text-xs font-bold transition ${
              idx === stepIndex
                ? "bg-slate-900 text-white"
                : idx < stepIndex
                ? "bg-emerald-50 text-emerald-800"
                : "bg-slate-100 text-slate-400"
            }`}
          >
            {idx + 1}. {s.label}
          </button>
        ))}
      </div>

      {stepIndex === 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {options.map((item) => {
            const active = item.id === selectedOption?.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`rounded-xl border p-4 text-left transition ${
                  active ? "border-slate-900 bg-slate-50 ring-1 ring-slate-900" : "border-slate-200 hover:border-slate-400"
                }`}
              >
                <div className="text-xs font-bold uppercase text-slate-400">{item.category}</div>
                <div className="mt-1 font-bold text-slate-900">{item.title}</div>
                <div className="mt-2 text-sm font-extrabold text-slate-700">
                  {formatCurrency(item.unitPrice, { symbol: currencySymbol })}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {stepIndex === 1 && (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-700">
            Quantity / Units
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Full Name
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Ada Lovelace"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Phone or Email
            <input
              type="text"
              value={customerContact}
              onChange={(e) => setCustomerContact(e.target.value)}
              placeholder="+2348012345678"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Additional Notes
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional instructions"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
        </div>
      )}

      {stepIndex >= 2 && selectedOption && (
        <div className="rounded-xl bg-slate-50 p-4 text-sm space-y-2">
          <div className="flex justify-between">
            <span className="text-slate-500">Selected Item</span>
            <span className="font-bold text-slate-900">{selectedOption.title} (×{quantity})</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Contact</span>
            <span className="font-semibold text-slate-800">{customerName} — {customerContact}</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base">
            <span className="font-bold text-slate-900">Total</span>
            <span className="font-extrabold text-slate-900">
              {formatCurrency(totalAmount, { symbol: currencySymbol })}
            </span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          disabled={stepIndex === 0}
          onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
          className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 disabled:opacity-40"
        >
          Back
        </button>
        {stepIndex < Math.max(2, steps.length - 1) ? (
          <ActionButton type="button" onClick={() => setStepIndex((i) => i + 1)}>
            Continue
          </ActionButton>
        ) : (
          <ActionButton type="button" disabled={submitting} onClick={handleComplete}>
            {submitting ? "Submitting..." : "Confirm & Submit"}
          </ActionButton>
        )}
      </div>
    </SurfaceCard>
  );
}
