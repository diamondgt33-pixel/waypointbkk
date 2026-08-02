"use client";

import { useLang } from "@/lib/i18n/LangContext";
import { useWishlist } from "@/lib/wishlist";
import { formatPrice } from "@/lib/format";
import { CAT_LABEL } from "@/lib/constants";
import type { TourWithDetails } from "@/lib/types";

export function TourCard({ tour, onOpen }: { tour: TourWithDetails; onOpen: () => void }) {
  const { lang } = useLang();
  const wishlist = useWishlist();
  const name = lang === "th" ? tour.name_th : tour.name_en;
  const duration = lang === "th" ? tour.duration_th : tour.duration_en;
  const tag = lang === "th" ? tour.tag_th : tour.tag_en;
  const cover = tour.image_url || tour.tour_photos[0]?.url;

  return (
    <div className="group overflow-hidden rounded-2xl border border-line bg-paper shadow-brand transition hover:-translate-y-0.5">
      <button type="button" onClick={onOpen} className="block w-full text-left">
        <div
          className="relative h-44 w-full bg-cover bg-center"
          style={cover ? { backgroundImage: `url(${cover})` } : { background: tour.color }}
        >
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-ink">
            {tag}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              wishlist.toggle(tour.id);
            }}
            aria-label="wishlist"
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-base"
          >
            {wishlist.has(tour.id) ? "♥" : "♡"}
          </button>
        </div>
        <div className="p-4">
          <div className="flex flex-wrap gap-1.5 text-xs text-mute">
            {tour.categories.map((c) => (
              <span key={c} className="rounded-full bg-paper-dim px-2 py-0.5">
                {CAT_LABEL[lang][c]}
              </span>
            ))}
          </div>
          <h3 className="mt-2 font-display text-lg font-semibold text-ink">{name}</h3>
          <div className="mt-1 text-sm text-mute">{duration}</div>
          <div className="mt-1 text-sm text-gold">
            ★ {tour.rating.toFixed(1)} ({tour.review_count})
          </div>
          <div className="mt-3 font-display text-xl font-semibold text-brand">
            {formatPrice(tour.price_thb)}
          </div>
        </div>
      </button>
    </div>
  );
}
