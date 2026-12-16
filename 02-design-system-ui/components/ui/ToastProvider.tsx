"use client";

import React, { createContext, useCallback, useContext, useState } from "react";

export type ToastVariant = "success" | "error" | "warning" | "info";
export interface ToastItem { id: string; title: string; description?: string; variant: ToastVariant; }

interface ToastContextValue {
  pushToast: (toast: Omit<ToastItem, "id">) => void;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => setToasts((prev) => prev.filter((t) => t.id !== id)), []);
  const pushToast = useCallback((item: Omit<ToastItem, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...item, id }]);
    setTimeout(() => dismiss(id), item.variant === "error" ? 5500 : 3800);
  }, [dismiss]);

  const success = useCallback((title: string, description?: string) => pushToast({ title, description, variant: "success" }), [pushToast]);
  const error = useCallback((title: string, description?: string) => pushToast({ title, description, variant: "error" }), [pushToast]);

  return (
    <ToastContext.Provider value={{ pushToast, success, error, dismiss }}>
      {children}
      {toasts.length > 0 && (
        <div aria-live="polite" className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)]">
          {toasts.map((t) => (
            <div key={t.id} className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-lg">
              <div className="text-sm">
                <div className="font-bold">{t.title}</div>
                {t.description && <div className="mt-0.5 text-xs text-slate-600">{t.description}</div>}
              </div>
              <button type="button" onClick={() => dismiss(t.id)} className="text-xs font-bold text-slate-400 hover:text-slate-900">✕</button>
            </div>
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  return useContext(ToastContext) ?? { pushToast: () => {}, success: () => {}, error: () => {}, dismiss: () => {} };
}
