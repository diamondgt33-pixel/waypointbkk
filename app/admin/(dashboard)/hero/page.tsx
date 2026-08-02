"use client";

import { useEffect, useState } from "react";
import { useAdminLang } from "@/lib/i18n/AdminLangContext";
import { supabaseBrowser } from "@/lib/supabase/browserClient";
import { uploadImage } from "@/lib/image";
import type { HeroSlide } from "@/lib/types";

const PRESET_COLORS = [
  "linear-gradient(135deg,#7a6a3a,#241c14)",
  "linear-gradient(135deg,#a2603f,#241c14)",
  "linear-gradient(135deg,#2f6a5e,#12241f)",
  "linear-gradient(135deg,#3a5a6e,#141f26)",
];

export default function HeroAdminPage() {
  const { at } = useAdminLang();
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  useEffect(() => {
    reload();
  }, []);
  async function reload() {
    const { data } = await supabaseBrowser().from("hero_slides").select("*").order("created_at", { ascending: true });
    setSlides((data ?? []) as HeroSlide[]);
  }

  async function addSlide() {
    const color = PRESET_COLORS[slides.length % PRESET_COLORS.length];
    await supabaseBrowser().from("hero_slides").insert({ image_url: "", color, caption_en: "", caption_th: "" } as never);
    reload();
  }
  async function deleteSlide(id: string) {
    await supabaseBrowser().from("hero_slides").delete().eq("id", id);
    reload();
  }
  async function updateSlide(id: string, patch: Partial<HeroSlide>) {
    setSlides((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    await supabaseBrowser().from("hero_slides").update(patch as never).eq("id", id);
  }
  async function handleUpload(id: string, file: File) {
    setUploadingId(id);
    const url = await uploadImage(file, "hero");
    await updateSlide(id, { image_url: url });
    setUploadingId(null);
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink">{at("hero.title")}</h1>
        <button type="button" onClick={addSlide} className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white">
          {at("hero.addSlide")}
        </button>
      </div>
      <p className="mb-5 max-w-2xl text-sm text-mute">{at("hero.sub")}</p>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {slides.map((s) => (
          <div key={s.id} className="rounded-xl border border-line bg-paper p-4">
            <div className="h-32 w-full rounded-lg bg-cover bg-center" style={s.image_url ? { backgroundImage: `url(${s.image_url})` } : { background: s.color }} />
            <label className="mt-1 block text-xs text-mute">{at("hero.bannerSize")}</label>
            <label className="mt-2 inline-block cursor-pointer rounded-lg border border-line px-3 py-1.5 text-xs font-semibold">
              {uploadingId === s.id ? "…" : at("hero.uploadPhoto")}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleUpload(s.id, e.target.files[0])} />
            </label>
            <div className="mt-3">
              <label className="mb-1 block text-xs font-semibold text-mute">{at("hero.caption")}</label>
              <input
                defaultValue={s.caption_en}
                placeholder={at("hero.captionPh")}
                onBlur={(e) => updateSlide(s.id, { caption_en: e.target.value })}
                className="w-full rounded-lg border border-line px-3 py-2 text-sm"
              />
              <input
                defaultValue={s.caption_th}
                placeholder={at("hero.captionPh")}
                onBlur={(e) => updateSlide(s.id, { caption_th: e.target.value })}
                className="mt-2 w-full rounded-lg border border-line px-3 py-2 text-sm"
              />
            </div>
            <button type="button" onClick={() => deleteSlide(s.id)} className="mt-3 text-xs font-semibold text-clay">
              {at("hero.deleteSlide")}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
