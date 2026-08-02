"use client";

import { useEffect, useState } from "react";
import { useAdminLang } from "@/lib/i18n/AdminLangContext";
import { supabaseBrowser } from "@/lib/supabase/browserClient";
import { uploadImage } from "@/lib/image";
import { DEFAULT_TOURS } from "@/lib/defaultTours";
import { slugify } from "@/lib/slug";
import type { Settings, Vehicle, NewsletterSignup } from "@/lib/types";

const CHEAT_SHEET = [
  { loc: "Hero Banner", size: "1920×900px", shape: "Wide landscape" },
  { loc: "Tour cover / gallery", size: "1200×900px", shape: "4:3 landscape" },
  { loc: "Itinerary stop photo", size: "800×600px", shape: "4:3 landscape" },
  { loc: "Vehicle photo", size: "1000×700px", shape: "Landscape" },
  { loc: "Review photo", size: "600×600px", shape: "Square" },
];

export default function SettingsAdminPage() {
  const { at } = useAdminLang();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [newsletter, setNewsletter] = useState<NewsletterSignup[]>([]);
  const [resetting, setResetting] = useState(false);
  const [uploadingVehicle, setUploadingVehicle] = useState(false);

  async function reload() {
    const client = supabaseBrowser();
    const [{ data: s }, { data: v }, { data: n }] = await Promise.all([
      client.from("settings").select("*").maybeSingle(),
      client.from("vehicles").select("*").eq("slug", "suv").maybeSingle(),
      client.from("newsletter_signups").select("*").order("created_at", { ascending: false }).limit(20),
    ]);
    setSettings((s as unknown as Settings) ?? null);
    setVehicle((v as unknown as Vehicle) ?? null);
    setNewsletter((n ?? []) as NewsletterSignup[]);
  }
  useEffect(() => {
    reload();
  }, []);

  async function patchSettings(fields: Record<string, unknown>) {
    await supabaseBrowser().from("settings").update(fields as never).eq("id", true);
  }
  async function patchVehicle(fields: Record<string, unknown>) {
    if (!vehicle) return;
    await supabaseBrowser().from("vehicles").update(fields as never).eq("id", vehicle.id);
    setVehicle((v) => (v ? { ...v, ...fields } : v));
  }
  async function handleVehiclePhoto(file: File) {
    setUploadingVehicle(true);
    const url = await uploadImage(file, "vehicle");
    await patchVehicle({ vehicle_photo_url: url });
    setUploadingVehicle(false);
  }

  async function resetTours() {
    if (!confirm(at("settings.resetWarn"))) return;
    setResetting(true);
    const client = supabaseBrowser();
    const { data: existing } = await client.from("tours").select("id");
    const ids = ((existing ?? []) as { id: string }[]).map((t) => t.id);
    if (ids.length) await client.from("tours").delete().in("id", ids);

    for (const t of DEFAULT_TOURS) {
      const { stops, ...tourFields } = t;
      const { data: inserted } = await client
        .from("tours")
        .insert({ ...tourFields, slug: slugify(t.slug) } as never)
        .select()
        .single();
      const tourId = (inserted as { id: string } | null)?.id;
      if (tourId && stops.length) {
        await client.from("tour_stops").insert(
          stops.map((s, i) => ({ tour_id: tourId, sort_order: i, time: s.time, name_en: s.name_en, name_th: s.name_th, desc_en: s.desc_en, desc_th: "", image_url: "" })) as never,
        );
      }
    }
    setResetting(false);
  }

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-2xl font-semibold text-ink">{at("settings.title")}</h1>
      <p className="mt-1 text-sm text-mute">{at("settings.sub")}</p>

      {settings && (
        <div className="mt-5 grid grid-cols-3 gap-3">
          <NumField label={at("settings.fuelPrice")} defaultValue={settings.fuel_price_per_liter} onBlur={(v) => patchSettings({ fuel_price_per_liter: v })} />
          <NumField label={at("settings.extraKm")} defaultValue={settings.extra_km_per_day} onBlur={(v) => patchSettings({ extra_km_per_day: v })} />
          <NumField label={at("settings.photoRate")} defaultValue={settings.photographer_day_rate} onBlur={(v) => patchSettings({ photographer_day_rate: v })} />
        </div>
      )}

      <h2 className="mt-8 mb-3 text-sm font-semibold text-ink">{at("settings.carTypes")}</h2>
      {vehicle && (
        <div className="rounded-xl border border-line bg-paper p-4">
          <div className="h-28 w-full max-w-xs rounded-lg bg-cover bg-center" style={vehicle.vehicle_photo_url ? { backgroundImage: `url(${vehicle.vehicle_photo_url})` } : { background: vehicle.vehicle_color }} />
          <p className="mt-1 text-xs text-mute">{at("settings.vehiclePhotoSize")}</p>
          <label className="mt-2 inline-block cursor-pointer rounded-lg border border-line px-3 py-1.5 text-xs font-semibold">
            {uploadingVehicle ? "…" : at("settings.uploadPhoto")}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleVehiclePhoto(e.target.files[0])} />
          </label>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <TextField label={at("settings.label")} defaultValue={vehicle.label_en} onBlur={(v) => patchVehicle({ label_en: v })} />
            <NumField label={at("settings.dayRate")} defaultValue={vehicle.day_rate} onBlur={(v) => patchVehicle({ day_rate: v })} />
            <NumField label={at("settings.fuelEff")} defaultValue={vehicle.km_per_liter} onBlur={(v) => patchVehicle({ km_per_liter: v })} />
            <NumField label={at("settings.maxAdults")} defaultValue={vehicle.max_adults} onBlur={(v) => patchVehicle({ max_adults: v })} />
            <NumField label={at("settings.maxChild")} defaultValue={vehicle.max_with_child} onBlur={(v) => patchVehicle({ max_with_child: v })} />
          </div>
        </div>
      )}

      <h2 className="mt-8 mb-3 text-sm font-semibold text-ink">{at("settings.newsletterTitle")}</h2>
      <p className="text-sm text-mute">{newsletter.length} {at("settings.signups")}</p>
      <ul className="mt-2 max-h-40 overflow-y-auto rounded-lg border border-line bg-paper p-3 text-sm">
        {newsletter.map((n) => (
          <li key={n.email} className="border-b border-line py-1 last:border-0">{n.email}</li>
        ))}
      </ul>

      <h2 className="mt-8 mb-3 text-sm font-semibold text-ink">{at("settings.cheatSheet")}</h2>
      <table className="w-full rounded-lg border border-line bg-paper text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs text-mute">
            <th className="p-2">{at("settings.cheatLoc")}</th>
            <th className="p-2">{at("settings.cheatSize")}</th>
            <th className="p-2">{at("settings.cheatShape")}</th>
          </tr>
        </thead>
        <tbody>
          {CHEAT_SHEET.map((row) => (
            <tr key={row.loc} className="border-b border-line last:border-0">
              <td className="p-2">{row.loc}</td>
              <td className="p-2">{row.size}</td>
              <td className="p-2">{row.shape}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-mute">{at("settings.cheatNote")}</p>

      <h2 className="mt-8 mb-3 text-sm font-semibold text-clay">{at("settings.dangerZone")}</h2>
      <div className="rounded-xl border border-clay/40 bg-clay/5 p-4">
        <p className="text-sm text-mute">{at("settings.resetWarn")}</p>
        <button
          type="button"
          onClick={resetTours}
          disabled={resetting}
          className="mt-3 rounded-full bg-clay px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {resetting ? "…" : at("settings.resetBtn")}
        </button>
      </div>
    </div>
  );
}

function NumField({ label, defaultValue, onBlur }: { label: string; defaultValue: number; onBlur: (v: number) => void }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-mute">{label}</label>
      <input type="number" defaultValue={defaultValue} onBlur={(e) => onBlur(parseFloat(e.target.value) || 0)} className="w-full rounded-lg border border-line px-2 py-1.5 text-sm" />
    </div>
  );
}
function TextField({ label, defaultValue, onBlur }: { label: string; defaultValue: string; onBlur: (v: string) => void }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-mute">{label}</label>
      <input defaultValue={defaultValue} onBlur={(e) => onBlur(e.target.value)} className="w-full rounded-lg border border-line px-2 py-1.5 text-sm" />
    </div>
  );
}
