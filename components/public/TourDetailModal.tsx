"use client";

import { TourDetail } from "@/components/public/TourDetail";
import type { TourWithDetails } from "@/lib/types";

export function TourDetailModal({ tour, onClose }: { tour: TourWithDetails; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 md:items-center" onClick={onClose}>
      <div
        className="relative w-full max-w-2xl rounded-2xl bg-paper p-6 shadow-brand"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-paper-dim text-lg"
          aria-label="Close"
        >
          ✕
        </button>
        <TourDetail tour={tour} />
      </div>
    </div>
  );
}
