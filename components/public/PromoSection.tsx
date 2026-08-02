"use client";

import { useState } from "react";
import Link from "next/link";
import { useLang } from "@/lib/i18n/LangContext";
import { formatPrice } from "@/lib/format";
import { collectAllPhotos } from "@/lib/gallery";
import type { TourWithDetails, Review, Vehicle } from "@/lib/types";

export function PromoSection({
  tours,
  reviews,
  vehicle,
}: {
  tours: TourWithDetails[];
  reviews: Review[];
  vehicle: Vehicle | null;
}) {
  const { lang, t } = useLang();
  const [aiInput, setAiInput] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [lightbox, setLightbox] = useState(false);
  const thumbs = collectAllPhotos(tours, reviews).slice(0, 4);

  async function handleAiRecommend() {
    if (!aiInput.trim()) return;
    setAiLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "recommend",
          lang,
          message: aiInput,
          tours: tours.map((g) => ({
            name: g.name_en,
            km: g.km,
            categories: g.categories,
            duration: g.duration_en,
          })),
        }),
      });
      const data = await res.json();
      setAiAnswer(data.reply ?? "");
    } catch {
      setAiAnswer(lang === "th" ? "ขออภัย ระบบไม่พร้อมใช้งาน ติดต่อเราทาง Line ได้เลยค่ะ" : "Sorry, the assistant is unavailable right now — contact us via LINE or phone.");
    } finally {
      setAiLoading(false);
    }
  }

  const label = vehicle ? (lang === "th" ? vehicle.label_th : vehicle.label_en) : "";

  return (
    <section id="promo" className="scroll-mt-20 py-16">
      <div className="mx-auto grid max-w-[1220px] grid-cols-1 gap-5 px-7 lg:grid-cols-3">
        <div className="flex flex-col justify-between rounded-2xl border border-line bg-paper p-6">
          <div>
            <h3 className="font-display text-lg font-semibold text-ink">{t("ai.title")}</h3>
            <p className="mt-1 text-sm text-mute">{t("ai.sub")}</p>
            <input
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAiRecommend()}
              placeholder={t("ai.ph")}
              className="mt-4 w-full rounded-lg border border-line px-3 py-2 text-sm"
            />
            {aiAnswer && <div className="mt-3 rounded-lg bg-paper-dim p-3 text-sm">{aiAnswer}</div>}
          </div>
          <button
            type="button"
            onClick={handleAiRecommend}
            disabled={aiLoading}
            className="mt-4 self-start rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
          >
            {aiLoading ? "…" : t("ai.btn")}
          </button>
        </div>

        <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-paper">
          <button
            type="button"
            onClick={() => vehicle?.vehicle_photo_url && setLightbox(true)}
            className="h-36 w-full bg-cover bg-center"
            style={
              vehicle?.vehicle_photo_url
                ? { backgroundImage: `url(${vehicle.vehicle_photo_url})` }
                : { background: vehicle?.vehicle_color ?? "linear-gradient(135deg,#3a5a6e,#141f26)" }
            }
          />
          <div className="flex flex-1 flex-col justify-between p-5">
            <div>
              <h3 className="font-display text-lg font-semibold text-ink">{t("suv.title")}</h3>
              <p className="mt-1 text-sm text-mute">{label || t("suv.sub")}</p>
              {vehicle && (
                <p className="mt-1 text-sm font-semibold text-brand">{formatPrice(vehicle.day_rate)}/day</p>
              )}
            </div>
            <a href="#tours" className="mt-4 self-start rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover">
              {t("suv.btn")}
            </a>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-line bg-paper">
          <div className="flex items-start justify-between gap-3 p-5 pb-3">
            <div>
              <h3 className="font-display text-lg font-semibold text-ink">{t("galpromo.title")}</h3>
              <p className="mt-1 text-sm text-mute">{t("galpromo.sub")}</p>
            </div>
            <Link href="/gallery" className="whitespace-nowrap rounded-full border border-line px-3 py-1.5 text-xs font-semibold">
              {t("galpromo.btn")}
            </Link>
          </div>
          <Link href="/gallery" className="grid grid-cols-2 gap-1 px-1 pb-1">
            {thumbs.length ? (
              thumbs.map((url, i) => (
                <div key={i} className="aspect-square rounded-lg bg-cover bg-center" style={{ backgroundImage: `url(${url})` }} />
              ))
            ) : (
              <div className="col-span-2 py-8 text-center text-xs text-mute">{t("galpromo.empty")}</div>
            )}
          </Link>
        </div>
      </div>

      {lightbox && vehicle?.vehicle_photo_url && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-6" onClick={() => setLightbox(false)}>
          <img src={vehicle.vehicle_photo_url} alt="" className="max-h-[85vh] max-w-[85vw] rounded-lg object-contain" />
        </div>
      )}
    </section>
  );
}
