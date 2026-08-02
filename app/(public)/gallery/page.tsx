"use client";

import { useState } from "react";
import { useLang } from "@/lib/i18n/LangContext";
import { useSiteData } from "@/lib/siteData";
import { collectAllPhotos } from "@/lib/gallery";

export default function GalleryPage() {
  const { t } = useLang();
  const { tours, reviews, loading } = useSiteData();
  const [lightbox, setLightbox] = useState<number | null>(null);
  const photos = collectAllPhotos(tours, reviews);

  return (
    <div className="mx-auto max-w-[1220px] px-7 py-12">
      <h1 className="font-display text-3xl font-semibold text-ink">{t("galpromo.pageTitle")}</h1>
      {!loading && photos.length === 0 && <p className="mt-6 text-mute">{t("galpromo.empty")}</p>}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {photos.map((url, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setLightbox(i)}
            className="aspect-square rounded-lg bg-cover bg-center"
            style={{ backgroundImage: `url(${url})` }}
          />
        ))}
      </div>
      {lightbox !== null && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-6" onClick={() => setLightbox(null)}>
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
