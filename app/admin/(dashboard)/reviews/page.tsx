"use client";

import { useEffect, useState } from "react";
import { useAdminLang } from "@/lib/i18n/AdminLangContext";
import { supabaseBrowser } from "@/lib/supabase/browserClient";
import { uploadImage } from "@/lib/image";
import type { Review } from "@/lib/types";

export default function ReviewsAdminPage() {
  const { at } = useAdminLang();
  const [reviews, setReviews] = useState<Review[]>([]);

  async function reload() {
    const { data } = await supabaseBrowser().from("reviews").select("*").order("created_at", { ascending: false });
    setReviews((data ?? []) as Review[]);
  }
  useEffect(() => {
    reload();
  }, []);

  async function addReview() {
    await supabaseBrowser().from("reviews").insert({
      name: "New Review", country: "", rating: 5, text_en: "", text_th: "", photos: [], approved: true,
    } as never);
    reload();
  }
  async function patch(id: string, fields: Record<string, unknown>) {
    await supabaseBrowser().from("reviews").update(fields as never).eq("id", id);
  }
  async function remove(id: string) {
    await supabaseBrowser().from("reviews").delete().eq("id", id);
    reload();
  }
  async function addPhoto(review: Review, file: File) {
    const url = await uploadImage(file, "reviews");
    await patch(review.id, { photos: [...review.photos, url] });
    reload();
  }
  async function removePhoto(review: Review, url: string) {
    await patch(review.id, { photos: review.photos.filter((p) => p !== url) });
    reload();
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink">{at("reviews.title")}</h1>
        <button type="button" onClick={addReview} className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white">
          {at("reviews.addReview")}
        </button>
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {reviews.map((r) => (
          <div key={r.id} className="rounded-2xl border border-line bg-paper p-5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-mute">{at("reviews.name")}</label>
                <input defaultValue={r.name} onBlur={(e) => patch(r.id, { name: e.target.value })} className="w-full rounded-lg border border-line px-2 py-1.5 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mute">{at("reviews.country")}</label>
                <input defaultValue={r.country} onBlur={(e) => patch(r.id, { country: e.target.value })} className="w-full rounded-lg border border-line px-2 py-1.5 text-sm" />
              </div>
            </div>
            <div className="mt-3">
              <label className="mb-1 block text-xs font-semibold text-mute">{at("reviews.rating")}</label>
              <select defaultValue={r.rating} onChange={(e) => patch(r.id, { rating: parseInt(e.target.value) })} className="rounded-lg border border-line px-2 py-1.5 text-sm">
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
            <div className="mt-3">
              <label className="mb-1 block text-xs font-semibold text-mute">{at("reviews.textEn")}</label>
              <textarea defaultValue={r.text_en} onBlur={(e) => patch(r.id, { text_en: e.target.value })} rows={3} className="w-full rounded-lg border border-line px-2 py-1.5 text-sm" />
            </div>
            <div className="mt-3">
              <label className="mb-1 block text-xs font-semibold text-mute">{at("reviews.photos")}</label>
              <p className="mb-1 text-xs text-mute">{at("reviews.photosSize")}</p>
              <div className="flex flex-wrap gap-2">
                {r.photos.map((url) => (
                  <div key={url} className="relative h-14 w-14">
                    <img src={url} alt="" className="h-14 w-14 rounded-lg object-cover" />
                    <button type="button" onClick={() => removePhoto(r, url)} className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-clay text-xs text-white">✕</button>
                  </div>
                ))}
                <label className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-lg border border-dashed border-line text-[10px] text-mute">
                  {at("reviews.addPhotos")}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && addPhoto(r, e.target.files[0])} />
                </label>
              </div>
            </div>
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input type="checkbox" defaultChecked={r.approved} onChange={(e) => patch(r.id, { approved: e.target.checked })} />
              {at("reviews.approved")}
            </label>
            <button type="button" onClick={() => remove(r.id)} className="mt-3 block text-sm font-semibold text-clay">
              {at("reviews.delete")}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
