"use client";

import React, { useMemo, useState } from "react";
import type { MediaDeckItem } from "../types/gallery";
import { useMobileBackState } from "@/hooks/use-mobile-back-nav";
import { SurfaceCard, StatusBadge } from "@/components/ui/primitives";

interface MediaCardDeckGalleryProps {
  items: MediaDeckItem[];
  onSelectItem?: (item: MediaDeckItem) => void;
}

export function MediaCardDeckGallery({ items, onSelectItem }: MediaCardDeckGalleryProps) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  useMobileBackState(expandedCategory, setExpandedCategory, null, "media-deck-category");

  const grouped = useMemo(() => {
    const map = new Map<string, MediaDeckItem[]>();
    for (const item of items) {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    return Array.from(map.entries());
  }, [items]);

  if (expandedCategory) {
    const categoryItems = items.filter((i) => i.category === expandedCategory);
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setExpandedCategory(null)}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            ← Back to All Categories
          </button>
          <StatusBadge>{expandedCategory} ({categoryItems.length})</StatusBadge>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categoryItems.map((item) => (
            <SurfaceCard key={item.id} className="overflow-hidden p-0">
              {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.title} className="h-44 w-full object-cover" />
              ) : (
                <div className="flex h-44 items-center justify-center bg-slate-100 text-xs font-bold text-slate-400">
                  No Preview
                </div>
              )}
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-bold text-slate-900">{item.title}</h4>
                  {item.badgeText && <StatusBadge tone="success">{item.badgeText}</StatusBadge>}
                </div>
                {item.subtitle && <p className="mt-1 text-xs text-slate-500">{item.subtitle}</p>}
                {onSelectItem && (
                  <button
                    type="button"
                    onClick={() => onSelectItem(item)}
                    className="mt-3 w-full rounded-xl bg-slate-900 py-2 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    Select
                  </button>
                )}
              </div>
            </SurfaceCard>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {grouped.map(([category, groupItems]) => {
        const cover = groupItems[0];
        return (
          <SurfaceCard key={category} className="flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-slate-900">{category}</h3>
                <StatusBadge>{groupItems.length} items</StatusBadge>
              </div>
              {cover?.imageUrl && (
                <img src={cover.imageUrl} alt={cover.title} className="mt-3 h-36 w-full rounded-xl object-cover" />
              )}
            </div>
            <button
              type="button"
              onClick={() => setExpandedCategory(category)}
              className="mt-4 w-full rounded-xl border border-slate-300 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
            >
              See All ({groupItems.length})
            </button>
          </SurfaceCard>
        );
      })}
    </div>
  );
}
