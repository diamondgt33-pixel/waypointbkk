"use client";

import { useState } from "react";
import { useLang } from "@/lib/i18n/LangContext";
import { supabaseBrowser } from "@/lib/supabase/browserClient";
import { uploadImage } from "@/lib/image";
import { useSiteData } from "@/lib/siteData";

export function ReviewFormModal({ onClose }: { onClose: () => void }) {
  const { lang, t } = useLang();
  const { refetchReviews } = useSiteData();
  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handlePhotoUpload(files: FileList | null) {
    if (!files || !files.length) return;
    setUploading(true);
    try {
      const urls = await Promise.all(Array.from(files).map((f) => uploadImage(f, "reviews")));
      setPhotos((prev) => [...prev, ...urls]);
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const row = {
      name,
      country,
      rating,
      text_en: lang === "en" ? text : "",
      text_th: lang === "th" ? text : "",
      photos,
      approved: false,
    };
    const { error } = await supabaseBrowser().from("reviews").insert(row as never);
    setSubmitting(false);
    if (!error) {
      setSubmitted(true);
      refetchReviews();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="relative w-full max-w-md rounded-2xl bg-paper p-6 shadow-brand"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-paper-dim text-lg"
        >
          ✕
        </button>
        {!submitted ? (
          <>
            <h3 className="font-display text-xl font-semibold text-ink">{t("reviews.formTitle")}</h3>
            <p className="mt-1 text-sm text-mute">{t("reviews.formSub")}</p>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-mute">{t("modal.name")}</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-line px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mute">{t("reviews.country")}</label>
                <input required value={country} onChange={(e) => setCountry(e.target.value)} className="w-full rounded-lg border border-line px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mute">{t("reviews.rating")}</label>
                <div className="flex gap-1 text-2xl">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setRating(n)} className={n <= rating ? "text-gold" : "text-line"}>
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mute">{t("reviews.yourReview")}</label>
                <textarea required value={text} onChange={(e) => setText(e.target.value)} rows={4} className="w-full rounded-lg border border-line px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mute">{t("reviews.photosLabel")}</label>
                {photos.length > 0 && (
                  <div className="mb-2 flex flex-wrap gap-2">
                    {photos.map((url, i) => (
                      <img key={i} src={url} alt="" className="h-14 w-14 rounded-lg object-cover" />
                    ))}
                  </div>
                )}
                <label className="inline-block cursor-pointer rounded-lg border border-line px-3 py-1.5 text-xs font-semibold">
                  {uploading ? "…" : t("reviews.addPhotosBtn")}
                  <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handlePhotoUpload(e.target.files)} />
                </label>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
              >
                {t("reviews.formSubmit")}
              </button>
            </form>
          </>
        ) : (
          <div className="py-4 text-center">
            <div className="mb-3 text-4xl">✓</div>
            <h3 className="font-display text-xl font-semibold text-ink">{t("reviews.thanksTitle")}</h3>
            <p className="mt-1 text-sm text-mute">{t("reviews.thanksSub")}</p>
            <button type="button" onClick={onClose} className="mt-5 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white">
              {t("modal.close")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
