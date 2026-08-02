"use client";

import { useState } from "react";
import { useLang } from "@/lib/i18n/LangContext";
import { useBookingModal } from "@/lib/bookingModal";
import { useWishlist } from "@/lib/wishlist";
import { formatPrice } from "@/lib/format";
import { CAT_LABEL } from "@/lib/constants";
import type { TourWithDetails } from "@/lib/types";

export function TourDetail({ tour }: { tour: TourWithDetails }) {
  const { lang, t } = useLang();
  const booking = useBookingModal();
  const wishlist = useWishlist();
  const photos = [tour.image_url, ...tour.tour_photos.map((p) => p.url)].filter(Boolean);
  const [lightbox, setLightbox] = useState<number | null>(null);

  const name = lang === "th" ? tour.name_th : tour.name_en;
  const desc = lang === "th" ? tour.desc_th : tour.desc_en;
  const duration = lang === "th" ? tour.duration_th : tour.duration_en;
  const tag = lang === "th" ? tour.tag_th : tour.tag_en;
  const includes = lang === "th" ? tour.includes_th : tour.includes_en;
  const excludes = lang === "th" ? tour.excludes_th : tour.excludes_en;

  return (
    <div>
      {photos.length > 0 && (
        <div className="mb-5 flex gap-2 overflow-x-auto">
          {photos.map((url, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setLightbox(i)}
              className="h-28 w-40 flex-shrink-0 rounded-lg bg-cover bg-center"
              style={{ backgroundImage: `url(${url})` }}
            />
          ))}
        </div>
      )}
      {!photos.length && (
        <div className="mb-5 h-40 rounded-lg" style={{ background: tour.color }} />
      )}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="rounded-full bg-paper-dim px-2.5 py-1 text-xs font-semibold">{tag}</span>
          <h2 className="mt-2 font-display text-2xl font-semibold text-ink">{name}</h2>
          <div className="mt-1 text-sm text-mute">
            {duration} · ★ {tour.rating.toFixed(1)} ({tour.review_count})
          </div>
        </div>
        <button
          type="button"
          onClick={() => wishlist.toggle(tour.id)}
          className="rounded-full border border-line px-3 py-1.5 text-sm"
        >
          {wishlist.has(tour.id) ? "♥ Saved" : "♡ Save"}
        </button>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-text">{desc}</p>

      <div className="mt-4 flex flex-wrap gap-1.5 text-xs text-mute">
        {tour.categories.map((c) => (
          <span key={c} className="rounded-full bg-paper-dim px-2 py-0.5">
            {CAT_LABEL[lang][c]}
          </span>
        ))}
      </div>

      <div className="mt-5 rounded-xl border border-line bg-paper-dim p-4 text-sm">
        <div className="font-semibold">
          {lang === "th" ? "จำนวนที่นั่ง" : "Seating capacity"}
        </div>
        <div className="mt-1 text-mute">
          {lang === "th"
            ? `ผู้ใหญ่สูงสุด ${tour.max_adults} คน (${tour.max_with_child} คน หากมีเด็กเล็ก 1 คน)`
            : `Up to ${tour.max_adults} adults (${tour.max_with_child} with 1 young child)`}
        </div>
        <div className="mt-2 text-xs text-mute">
          {tour.includes_toll
            ? lang === "th" ? "✓ ราคารวมค่าทางด่วนแล้ว" : "✓ Price includes toll fees"
            : lang === "th" ? "ไม่รวมค่าทางด่วน" : "Toll fees not included"}
          {" · "}
          {tour.includes_staff_entrance
            ? lang === "th" ? "✓ รวมค่าเข้าสถานที่คนขับ/ช่างภาพ" : "✓ Includes driver/photographer entrance fees"
            : lang === "th" ? "ไม่รวมค่าเข้าสถานที่คนขับ/ช่างภาพ" : "Driver/photographer entrance fees not included"}
        </div>
      </div>

      {(includes.length > 0 || excludes.length > 0) && (
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {includes.length > 0 && (
            <div>
              <div className="mb-1.5 text-sm font-semibold text-ink">
                {lang === "th" ? "รวมอะไรบ้าง" : "What's Included"}
              </div>
              <ul className="space-y-1 text-sm text-text">
                {includes.map((line, i) => (
                  <li key={i}>✓ {line}</li>
                ))}
              </ul>
            </div>
          )}
          {excludes.length > 0 && (
            <div>
              <div className="mb-1.5 text-sm font-semibold text-ink">
                {lang === "th" ? "ไม่รวมอะไรบ้าง" : "Not Included"}
              </div>
              <ul className="space-y-1 text-sm text-mute">
                {excludes.map((line, i) => (
                  <li key={i}>✕ {line}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {tour.tour_stops.length > 0 && (
        <div className="mt-6">
          <div className="mb-2 text-sm font-semibold text-ink">
            {lang === "th" ? "กำหนดการเดินทาง" : "Itinerary"}
          </div>
          <div className="space-y-3">
            {tour.tour_stops.map((stop) => {
              const stopName = lang === "th" ? stop.name_th : stop.name_en;
              const stopDesc = lang === "th" ? stop.desc_th : stop.desc_en;
              return (
                <div key={stop.id} className="flex gap-3 text-sm">
                  <div className="w-14 flex-shrink-0 font-semibold text-brand">{stop.time}</div>
                  <div>
                    <div className="font-medium text-ink">{stopName}</div>
                    {stopDesc && <div className="text-mute">{stopDesc}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
        <div className="font-display text-2xl font-semibold text-brand">
          {formatPrice(tour.price_thb)}
        </div>
        <button
          type="button"
          onClick={() => booking.open({ tourId: tour.id, pkgLabel: name })}
          className="rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-hover"
        >
          {t("modal.submit")}
        </button>
      </div>

      {lightbox !== null && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-6"
          onClick={() => setLightbox(null)}
        >
          <button
            className="absolute left-6 top-1/2 -translate-y-1/2 text-3xl text-white"
            onClick={(e) => {
              e.stopPropagation();
              setLightbox((i) => (i! - 1 + photos.length) % photos.length);
            }}
          >
            ‹
          </button>
          <img src={photos[lightbox]} alt="" className="max-h-[85vh] max-w-[85vw] rounded-lg object-contain" />
          <button
            className="absolute right-6 top-1/2 -translate-y-1/2 text-3xl text-white"
            onClick={(e) => {
              e.stopPropagation();
              setLightbox((i) => (i! + 1) % photos.length);
            }}
          >
            ›
          </button>
        </div>
      )}
    </div>
  );
}
