"use client";

import { useEffect, useState } from "react";
import { useAdminLang } from "@/lib/i18n/AdminLangContext";
import { supabaseBrowser } from "@/lib/supabase/browserClient";
import { calcRealTourTrip } from "@/lib/pricing";
import { formatPrice } from "@/lib/format";
import type { Package, Tour, Vehicle, Settings } from "@/lib/types";

export default function PackagesAdminPage() {
  const { at } = useAdminLang();
  const [packages, setPackages] = useState<Package[]>([]);
  const [tours, setTours] = useState<Tour[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);

  async function reload() {
    const client = supabaseBrowser();
    const [{ data: p }, { data: t }, { data: v }, { data: s }] = await Promise.all([
      client.from("packages").select("*").order("created_at", { ascending: true }),
      client.from("tours").select("*"),
      client.from("vehicles").select("*"),
      client.from("settings").select("*").maybeSingle(),
    ]);
    setPackages((p ?? []) as Package[]);
    setTours((t ?? []) as Tour[]);
    setVehicles((v ?? []) as Vehicle[]);
    setSettings((s as unknown as Settings) ?? null);
  }
  useEffect(() => {
    reload();
  }, []);

  async function addPackage() {
    await supabaseBrowser().from("packages").insert({
      price_thb: 0, unit_en: "/ trip", unit_th: "/ ทริป", featured: false,
      name_en: "New Package", name_th: "", desc_en: "", desc_th: "", features_en: [], features_th: [],
    } as never);
    reload();
  }
  async function patch(id: string, fields: Record<string, unknown>) {
    await supabaseBrowser().from("packages").update(fields as never).eq("id", id);
  }
  async function remove(id: string) {
    await supabaseBrowser().from("packages").delete().eq("id", id);
    reload();
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink">{at("packages.title")}</h1>
        <button type="button" onClick={addPackage} className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white">
          {at("packages.addPackage")}
        </button>
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {packages.map((pkg) => (
          <PackageEditor key={pkg.id} pkg={pkg} tours={tours} vehicles={vehicles} settings={settings} onPatch={(f) => patch(pkg.id, f)} onDelete={() => remove(pkg.id)} />
        ))}
      </div>
    </div>
  );
}

function PackageEditor({
  pkg, tours, vehicles, settings, onPatch, onDelete,
}: {
  pkg: Package; tours: Tour[]; vehicles: Vehicle[]; settings: Settings | null;
  onPatch: (f: Record<string, unknown>) => void; onDelete: () => void;
}) {
  const { at } = useAdminLang();
  const [routeTourId, setRouteTourId] = useState("");
  const [days, setDays] = useState(2);
  const [carSlug, setCarSlug] = useState(vehicles[0]?.slug ?? "");
  const [includePhoto, setIncludePhoto] = useState(true);
  const [suggested, setSuggested] = useState<number | null>(null);

  function calcSuggested() {
    const tour = tours.find((t) => t.id === routeTourId);
    const car = vehicles.find((v) => v.slug === carSlug);
    if (!tour || !car || !settings) return;
    const result = calcRealTourTrip({
      oneWayKm: tour.km, days, carDayRate: car.day_rate, carKmPerLiter: car.km_per_liter,
      fuelPricePerLiter: settings.fuel_price_per_liter, extraKmPerDay: settings.extra_km_per_day,
      includePhotographer: includePhoto, photographerDayRate: settings.photographer_day_rate,
    });
    setSuggested(result.total);
  }

  return (
    <div className={`rounded-2xl border p-5 ${pkg.featured ? "border-brand" : "border-line"} bg-paper`}>
      <div className="grid grid-cols-2 gap-3">
        <Field label={at("packages.price")} type="number" defaultValue={String(pkg.price_thb)} onBlur={(v) => onPatch({ price_thb: parseInt(v) || 0 })} />
        <label className="flex items-center gap-2 self-end pb-2 text-xs font-semibold">
          <input type="checkbox" defaultChecked={pkg.featured} onChange={(e) => onPatch({ featured: e.target.checked })} />
          {at("packages.featured")}
        </label>
        <Field label={at("packages.nameEn")} defaultValue={pkg.name_en} onBlur={(v) => onPatch({ name_en: v })} />
        <Field label={at("packages.nameTh")} defaultValue={pkg.name_th} onBlur={(v) => onPatch({ name_th: v })} />
        <Field label={at("packages.unit")} defaultValue={pkg.unit_en} onBlur={(v) => onPatch({ unit_en: v })} />
        <Field label={at("packages.unitTh")} defaultValue={pkg.unit_th} onBlur={(v) => onPatch({ unit_th: v })} />
      </div>
      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-mute">{at("packages.descEn")}</label>
          <textarea defaultValue={pkg.desc_en} onBlur={(e) => onPatch({ desc_en: e.target.value })} rows={2} className="w-full rounded-lg border border-line px-2 py-1.5 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-mute">{at("packages.descTh")}</label>
          <textarea defaultValue={pkg.desc_th} onBlur={(e) => onPatch({ desc_th: e.target.value })} rows={2} className="w-full rounded-lg border border-line px-2 py-1.5 text-sm" />
        </div>
        <ListField label="Features (EN)" defaultValue={pkg.features_en} onBlur={(v) => onPatch({ features_en: v })} />
        <ListField label="Features (TH)" defaultValue={pkg.features_th} onBlur={(v) => onPatch({ features_th: v })} />
      </div>

      <div className="mt-3 rounded-lg bg-paper-dim p-3">
        <div className="mb-2 text-xs font-semibold text-mute">{at("packages.costHelper")}</div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <select value={routeTourId} onChange={(e) => setRouteTourId(e.target.value)} className="rounded border border-line px-2 py-1.5">
            <option value="">{at("packages.pickRoute")}</option>
            {tours.map((t) => (
              <option key={t.id} value={t.id}>{t.name_en}</option>
            ))}
          </select>
          <select value={carSlug} onChange={(e) => setCarSlug(e.target.value)} className="rounded border border-line px-2 py-1.5">
            {vehicles.map((v) => (
              <option key={v.slug} value={v.slug}>{v.slug}</option>
            ))}
          </select>
          <input type="number" min={1} value={days} onChange={(e) => setDays(parseInt(e.target.value) || 1)} className="rounded border border-line px-2 py-1.5" placeholder={at("packages.days")} />
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={includePhoto} onChange={(e) => setIncludePhoto(e.target.checked)} />
            {at("packages.includePhoto")}
          </label>
        </div>
        <button type="button" onClick={calcSuggested} className="mt-2 rounded border border-line px-2 py-1 text-xs">
          {at("packages.costHelper")}
        </button>
        {suggested !== null && (
          <div className="mt-2 text-xs">
            {at("packages.suggested")} {formatPrice(suggested)}{" "}
            <button type="button" onClick={() => onPatch({ price_thb: suggested })} className="font-semibold text-brand underline">
              {at("packages.usePrice")}
            </button>
          </div>
        )}
      </div>

      <button type="button" onClick={onDelete} className="mt-3 text-sm font-semibold text-clay">
        {at("packages.delete")}
      </button>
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
