"use client";

import { useMemo, useState } from "react";
import { useLang } from "@/lib/i18n/LangContext";
import { CATEGORIES, CAT_LABEL, type Category } from "@/lib/constants";
import { TourCard } from "@/components/public/TourCard";
import { TourDetailModal } from "@/components/public/TourDetailModal";
import type { TourWithDetails } from "@/lib/types";

export function TourGrid({ tours, destQuery }: { tours: TourWithDetails[]; destQuery: string }) {
  const { lang, t } = useLang();
  const [activeCat, setActiveCat] = useState<Category | "all">("all");
  const [openTour, setOpenTour] = useState<TourWithDetails | null>(null);

  const filtered = useMemo(() => {
    const q = destQuery.trim().toLowerCase();
    return tours.filter((tour) => {
      if (activeCat !== "all" && !tour.categories.includes(activeCat)) return false;
      if (!q) return true;
      const name = (lang === "th" ? tour.name_th : tour.name_en).toLowerCase();
      return name.includes(q);
    });
  }, [tours, activeCat, destQuery, lang]);

  return (
    <section id="tours" className="scroll-mt-20 py-16">
      <div className="mx-auto max-w-[1220px] px-7">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-brand">{t("tours.tag")}</div>
            <h2 className="font-display text-3xl font-semibold text-ink">{t("tours.title")}</h2>
          </div>
          <p className="max-w-sm text-sm text-mute">{t("tours.sub")}</p>
        </div>
        <div className="mb-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCat("all")}
            className={`rounded-full border px-3 py-1.5 text-sm ${activeCat === "all" ? "border-brand bg-brand text-white" : "border-line bg-paper"}`}
          >
            {lang === "th" ? "ทั้งหมด" : "All"}
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setActiveCat(c)}
              className={`rounded-full border px-3 py-1.5 text-sm ${activeCat === c ? "border-brand bg-brand text-white" : "border-line bg-paper"}`}
            >
              {CAT_LABEL[lang][c]}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tour) => (
            <TourCard key={tour.id} tour={tour} onOpen={() => setOpenTour(tour)} />
          ))}
        </div>
      </div>
      {openTour && <TourDetailModal tour={openTour} onClose={() => setOpenTour(null)} />}
    </section>
  );
}
