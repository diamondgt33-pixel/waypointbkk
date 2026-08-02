"use client";

import { useState } from "react";
import { useLang } from "@/lib/i18n/LangContext";
import { ReviewFormModal } from "@/components/public/ReviewFormModal";
import type { Review } from "@/lib/types";

export function ReviewsSection({ reviews }: { reviews: Review[] }) {
  const { lang, t } = useLang();
  const [showForm, setShowForm] = useState(false);
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 4.9;

  return (
    <section id="reviews" className="scroll-mt-20 py-16">
      <div className="mx-auto max-w-[1220px] px-7">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-brand">{t("reviews.tag")}</div>
            <h2 className="font-display text-3xl font-semibold text-ink">
              {avg.toFixed(1)} ★ ({reviews.length}+ {lang === "th" ? "รีวิว" : "Reviews"})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="rounded-full border border-brand px-4 py-2 text-sm font-semibold text-brand hover:bg-brand hover:text-white"
          >
            {t("reviews.writeBtn")}
          </button>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r) => {
            const text = lang === "th" ? r.text_th : r.text_en;
            return (
              <div key={r.id} className="rounded-2xl border border-line bg-paper p-5">
                <div className="text-gold">{"★".repeat(r.rating)}</div>
                <p className="mt-2 text-sm text-text">{text}</p>
                <div className="mt-3 text-sm font-semibold text-ink">{r.name}</div>
                <div className="text-xs text-mute">{r.country}</div>
                {r.photos.length > 0 && (
                  <div className="mt-3 flex gap-2">
                    {r.photos.map((url, i) => (
                      <img key={i} src={url} alt="" className="h-14 w-14 rounded-lg object-cover" />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {showForm && <ReviewFormModal onClose={() => setShowForm(false)} />}
    </section>
  );
}
