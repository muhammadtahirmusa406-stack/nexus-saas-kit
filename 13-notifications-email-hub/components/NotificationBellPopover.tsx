"use client";

import React, { useState } from "react";
import type { AppNotification } from "../types/notifications";
import { useMobileBackOverlay } from "@/hooks/use-mobile-back-nav";
import { SurfaceCard, StatusBadge } from "@/components/ui/primitives";

interface NotificationBellPopoverProps {
  items: AppNotification[];
  onMarkRead: (id: string) => Promise<void>;
}

export function NotificationBellPopover({ items, onMarkRead }: NotificationBellPopoverProps) {
  const [open, setOpen] = useState(false);
  useMobileBackOverlay(open, () => setOpen(false), "notifications-popover");

  const unreadCount = items.filter((n) => !n.isRead).length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
      >
        <span>Alerts</span>
        {unreadCount > 0 && <StatusBadge tone="danger">{unreadCount}</StatusBadge>}
      </button>

      {open && (
        <SurfaceCard className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] z-50 space-y-2 p-3 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-xs font-extrabold uppercase text-slate-500">Notifications</span>
            <button type="button" onClick={() => setOpen(false)} className="text-xs text-slate-400">
              Close
            </button>
          </div>

          {items.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400">No notifications yet.</div>
          ) : (
            <div className="max-h-72 overflow-y-auto space-y-2">
              {items.map((n) => (
                <div
                  key={n.id}
                  onClick={() => !n.isRead && onMarkRead(n.id)}
                  className={`rounded-xl p-2.5 text-xs cursor-pointer transition ${
                    n.isRead ? "bg-slate-50 text-slate-500" : "bg-amber-50/60 text-slate-900 font-medium"
                  }`}
                >
                  <div className="font-bold">{n.title}</div>
                  <div className="mt-0.5 text-[11px]">{n.body}</div>
                </div>
              ))}
            </div>
          )}
        </SurfaceCard>
      )}
    </div>
  );
}
