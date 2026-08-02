"use client";

import { useEffect, useState } from "react";
import { useAdminLang } from "@/lib/i18n/AdminLangContext";
import { supabaseBrowser } from "@/lib/supabase/browserClient";
import { uploadImage } from "@/lib/image";
import { listTours } from "@/lib/db/public";
import { slugify } from "@/lib/slug";
import { CATEGORIES, type Category } from "@/lib/constants";
import type { TourWithDetails } from "@/lib/types";

const PRESET_COLORS = [
  "linear-gradient(135deg,#7a6a3a,#241c14)", "linear-gradient(135deg,#a2603f,#241c14)",
  "linear-gradient(135deg,#2f6a5e,#12241f)", "linear-gradient(135deg,#3f5a48,#1c2a20)",
  "linear-gradient(135deg,#4b6a72,#1c2a2c)", "linear-gradient(135deg,#3a5a6e,#141f26)",
  "linear-gradient(135deg,#6e8f6e,#232b22)", "linear-gradient(135deg,#8a5a7a,#241c2a)",
];

export default function ToursAdminPage() {
  const { at } = useAdminLang();
  const [tours, setTours] = useState<TourWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  async function reload() {
    const data = await listTours(supabaseBrowser());
    setTours(data);
    setLoading(false);
  }
  useEffect(() => {
    reload();
  }, []);

  async function addTour() {
    const name = "New Tour";
    await supabaseBrowser().from("tours").insert({
      slug: slugify(name + "-" + Date.now().toString(36)),
      km: 100, color: PRESET_COLORS[tours.length % PRESET_COLORS.length], image_url: "",
      categories: ["nature"], rating: 4.8, review_count: 0, price_thb: 5000,
      duration_en: "1 Day Trip", duration_th: "", name_en: name, name_th: "ทัวร์",
      tag_en: "", tag_th: "", desc_en: "", desc_th: "",
      max_adults: 4, max_with_child: 5, includes_toll: false, includes_staff_entrance: false,
      customize_fee: 1000, includes_en: [], includes_th: [], excludes_en: [], excludes_th: [],
    } as never);
    reload();
  }

  if (loading) return <p className="text-mute">Loading…</p>;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink">{at("tours.title")}</h1>
        <button type="button" onClick={addTour} className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white">
          {at("tours.addTour")}
        </button>
      </div>
      <div className="space-y-6">
        {tours.map((tour) => (
          <TourEditor key={tour.id} tour={tour} onSaved={reload} />
        ))}
      </div>
    </div>
  );
}

function TourEditor({ tour, onSaved }: { tour: TourWithDetails; onSaved: () => void }) {
  const { at } = useAdminLang();
  const [uploading, setUploading] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);

  async function patch(fields: Record<string, unknown>) {
    await supabaseBrowser().from("tours").update(fields as never).eq("id", tour.id);
  }
  async function patchAndReload(fields: Record<string, unknown>) {
    await patch(fields);
    onSaved();
  }

  async function handleCover(file: File) {
    setUploading(true);
    const url = await uploadImage(file, "tours");
    await patchAndReload({ image_url: url });
    setUploading(false);
  }

  function toggleCategory(cat: Category) {
    const next = tour.categories.includes(cat) ? tour.categories.filter((c) => c !== cat) : [...tour.categories, cat];
    patchAndReload({ categories: next });
  }

  async function addPhoto(file: File) {
    const url = await uploadImage(file, "tours");
    await supabaseBrowser().from("tour_photos").insert({ tour_id: tour.id, url, sort_order: tour.tour_photos.length } as never);
    onSaved();
  }
  async function removePhoto(id: string) {
    await supabaseBrowser().from("tour_photos").delete().eq("id", id);
    onSaved();
  }

  async function addStop() {
    await supabaseBrowser().from("tour_stops").insert({
      tour_id: tour.id, sort_order: tour.tour_stops.length, time: "", name_en: "", name_th: "", desc_en: "", desc_th: "", image_url: "",
    } as never);
    onSaved();
  }
  async function updateStop(id: string, fields: Record<string, unknown>) {
    await supabaseBrowser().from("tour_stops").update(fields as never).eq("id", id);
  }
  async function removeStop(id: string) {
    await supabaseBrowser().from("tour_stops").delete().eq("id", id);
    onSaved();
  }
  async function uploadStopPhoto(id: string, file: File) {
    const url = await uploadImage(file, "stops");
    await supabaseBrowser().from("tour_stops").update({ image_url: url } as never).eq("id", id);
    onSaved();
  }

  async function deleteTour() {
    if (!confirm(at("tours.deleteTour") + "?")) return;
    await supabaseBrowser().from("tours").delete().eq("id", tour.id);
    onSaved();
  }

  return (
    <div className="rounded-2xl border border-line bg-paper p-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[240px_1fr]">
        <div>
          <div className="h-36 w-full rounded-lg bg-cover bg-center" style={tour.image_url ? { backgroundImage: `url(${tour.image_url})` } : { background: tour.color }} />
          <p className="mt-1 text-xs text-mute">{at("tours.coverSize")}</p>
          <label className="mt-2 inline-block cursor-pointer rounded-lg border border-line px-3 py-1.5 text-xs font-semibold">
            {uploading ? "…" : at("hero.uploadPhoto")}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleCover(e.target.files[0])} />
          </label>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {PRESET_COLORS.map((c) => (
              <button key={c} type="button" onClick={() => patchAndReload({ color: c, image_url: "" })} className="h-6 w-6 rounded-full border border-white/50" style={{ background: c }} />
            ))}
          </div>
          <details className="mt-2" open={linkOpen} onToggle={(e) => setLinkOpen(e.currentTarget.open)}>
            <summary className="cursor-pointer text-xs text-mute">{at("tours.pasteLink")}</summary>
            <input
              defaultValue={tour.image_url}
              placeholder={at("tours.linkPh")}
              onBlur={(e) => patchAndReload({ image_url: e.target.value })}
              className="mt-1 w-full rounded-lg border border-line px-2 py-1.5 text-xs"
            />
          </details>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label={at("tours.nameEn")} defaultValue={tour.name_en} onBlur={(v) => patchAndReload({ name_en: v })} />
            <Field label={at("tours.nameTh")} defaultValue={tour.name_th} onBlur={(v) => patchAndReload({ name_th: v })} />
            <Field label={at("tours.distance")} defaultValue={String(tour.km)} onBlur={(v) => patch({ km: parseFloat(v) || 0 })} />
            <Field label={at("tours.price")} type="number" defaultValue={String(tour.price_thb)} onBlur={(v) => patch({ price_thb: parseInt(v) || 0 })} />
            <Field label={at("tours.rating")} type="number" defaultValue={String(tour.rating)} onBlur={(v) => patch({ rating: parseFloat(v) || 0 })} />
            <Field label={at("tours.reviewCount")} type="number" defaultValue={String(tour.review_count)} onBlur={(v) => patch({ review_count: parseInt(v) || 0 })} />
            <Field label={at("tours.duration")} defaultValue={tour.duration_en} onBlur={(v) => patch({ duration_en: v })} />
            <Field label={at("tours.durationTh")} defaultValue={tour.duration_th} onBlur={(v) => patch({ duration_th: v })} />
            <Field label={at("tours.badgeTag")} defaultValue={tour.tag_en} onBlur={(v) => patch({ tag_en: v })} />
            <Field label={at("tours.badgeTagTh")} defaultValue={tour.tag_th} onBlur={(v) => patch({ tag_th: v })} />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-mute">{at("tours.categories")}</label>
            <div className="flex flex-wrap gap-3">
              {CATEGORIES.map((c) => (
                <label key={c} className="flex items-center gap-1.5 text-xs">
                  <input type="checkbox" checked={tour.categories.includes(c)} onChange={() => toggleCategory(c)} />
                  {c}
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-mute">{at("tours.descEn")}</label>
              <textarea defaultValue={tour.desc_en} onBlur={(e) => patch({ desc_en: e.target.value })} rows={3} className="w-full rounded-lg border border-line px-2 py-1.5 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-mute">{at("tours.descTh")}</label>
              <textarea defaultValue={tour.desc_th} onBlur={(e) => patch({ desc_th: e.target.value })} rows={3} className="w-full rounded-lg border border-line px-2 py-1.5 text-sm" />
            </div>
          </div>

          <div className="rounded-lg bg-paper-dim p-3">
            <div className="mb-1 text-xs font-semibold text-mute">{at("tours.capacityLabel")}</div>
            <div className="grid grid-cols-2 gap-3">
              <Field label={at("tours.maxAdults")} type="number" defaultValue={String(tour.max_adults)} onBlur={(v) => patch({ max_adults: parseInt(v) || 1 })} />
              <Field label={at("tours.maxChild")} type="number" defaultValue={String(tour.max_with_child)} onBlur={(v) => patch({ max_with_child: parseInt(v) || 1 })} />
            </div>
          </div>

          <div className="rounded-lg bg-paper-dim p-3">
            <div className="mb-2 text-xs font-semibold text-mute">{at("tours.costDisclosure")}</div>
            <label className="mb-1.5 flex items-center gap-2 text-xs">
              <input type="checkbox" checked={tour.includes_toll} onChange={(e) => patchAndReload({ includes_toll: e.target.checked })} />
              {at("tours.tollLabel")}
            </label>
            <label className="mb-2 flex items-center gap-2 text-xs">
              <input type="checkbox" checked={tour.includes_staff_entrance} onChange={(e) => patchAndReload({ includes_staff_entrance: e.target.checked })} />
              {at("tours.staffLabel")}
            </label>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              <ListField label={at("tours.includes")} defaultValue={tour.includes_en} onBlur={(v) => patch({ includes_en: v })} />
              <ListField label={at("tours.includesTh")} defaultValue={tour.includes_th} onBlur={(v) => patch({ includes_th: v })} />
              <ListField label={at("tours.excludes")} defaultValue={tour.excludes_en} onBlur={(v) => patch({ excludes_en: v })} />
              <ListField label={at("tours.excludesTh")} defaultValue={tour.excludes_th} onBlur={(v) => patch({ excludes_th: v })} />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-mute">{at("tours.packagePhotos")}</label>
            <p className="mb-2 text-xs text-mute">{at("tours.packagePhotosSize")}</p>
            <div className="flex flex-wrap gap-2">
              {tour.tour_photos.map((p) => (
                <div key={p.id} className="relative h-16 w-16">
                  <img src={p.url} alt="" className="h-16 w-16 rounded-lg object-cover" />
                  <button type="button" onClick={() => removePhoto(p.id)} className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-clay text-xs text-white">✕</button>
                </div>
              ))}
              <label className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-lg border border-dashed border-line text-xs text-mute">
                {at("tours.addPhotos")}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && addPhoto(e.target.files[0])} />
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-mute">{at("tours.placesLabel")}</label>
            <p className="mb-2 text-xs text-mute">{at("tours.placesSize")}</p>
            <div className="space-y-3">
              {tour.tour_stops.map((stop) => (
                <div key={stop.id} className="flex gap-3 rounded-lg border border-line p-3">
                  <div className="flex-shrink-0">
                    <div className="h-14 w-14 rounded-lg bg-cover bg-center bg-paper-dim" style={stop.image_url ? { backgroundImage: `url(${stop.image_url})` } : {}} />
                    <label className="mt-1 block cursor-pointer text-center text-[10px] text-brand">
                      ↑
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadStopPhoto(stop.id, e.target.files[0])} />
                    </label>
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <input defaultValue={stop.time} placeholder={at("tours.timePh")} onBlur={(e) => updateStop(stop.id, { time: e.target.value })} className="w-24 rounded border border-line px-2 py-1 text-xs" />
                    <div className="grid grid-cols-2 gap-1.5">
                      <input defaultValue={stop.name_en} placeholder={at("tours.namePh")} onBlur={(e) => updateStop(stop.id, { name_en: e.target.value })} className="rounded border border-line px-2 py-1 text-xs" />
                      <input defaultValue={stop.name_th} placeholder={at("tours.nameThPh")} onBlur={(e) => updateStop(stop.id, { name_th: e.target.value })} className="rounded border border-line px-2 py-1 text-xs" />
                      <input defaultValue={stop.desc_en} placeholder={at("tours.descPh")} onBlur={(e) => updateStop(stop.id, { desc_en: e.target.value })} className="rounded border border-line px-2 py-1 text-xs" />
                      <input defaultValue={stop.desc_th} placeholder={at("tours.descThPh")} onBlur={(e) => updateStop(stop.id, { desc_th: e.target.value })} className="rounded border border-line px-2 py-1 text-xs" />
                    </div>
                  </div>
                  <button type="button" onClick={() => removeStop(stop.id)} className="self-start text-xs text-clay">✕</button>
                </div>
              ))}
            </div>
            <button type="button" onClick={addStop} className="mt-2 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold">
              {at("tours.addPlace")}
            </button>
          </div>

          <button type="button" onClick={deleteTour} className="text-sm font-semibold text-clay">
            {at("tours.deleteTour")}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, defaultValue, onBlur, type = "text" }: { label: string; defaultValue: string; onBlur: (v: string) => void; type?: string }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-mute">{label}</label>
      <input type={type} defaultValue={defaultValue} onBlur={(e) => onBlur(e.target.value)} className="w-full rounded-lg border border-line px-2 py-1.5 text-sm" />
    </div>
  );
}

function ListField({ label, defaultValue, onBlur }: { label: string; defaultValue: string[]; onBlur: (v: string[]) => void }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-mute">{label}</label>
      <textarea
        defaultValue={defaultValue.join("\n")}
        onBlur={(e) => onBlur(e.target.value.split("\n").map((l) => l.trim()).filter(Boolean))}
        rows={3}
        className="w-full rounded-lg border border-line px-2 py-1.5 text-xs"
      />
    </div>
  );
}
