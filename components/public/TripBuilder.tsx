"use client";

import { useMemo, useState } from "react";
import { useLang } from "@/lib/i18n/LangContext";
import { useBookingModal } from "@/lib/bookingModal";
import { formatPrice } from "@/lib/format";
import { calcRealTourTrip, calcCustomRouteTrip, type LatLng } from "@/lib/pricing";
import { parseLatLngFromMapsUrl, resolveMapsLink, isShortMapsLink } from "@/lib/maps";
import type { TourWithDetails, Settings, Vehicle } from "@/lib/types";

interface RouteStop {
  id: string;
  name: string;
  link: string;
  coord: LatLng | null;
  pending: boolean;
  resolving: boolean;
}

const OTHER = "__other__";

export function TripBuilder({
  tours,
  settings,
  vehicle,
}: {
  tours: TourWithDetails[];
  settings: Settings | null;
  vehicle: Vehicle | null;
}) {
  const { lang, t } = useLang();
  const booking = useBookingModal();

  const [destId, setDestId] = useState<string>(tours[0]?.id ?? OTHER);
  const [days, setDays] = useState(2);
  const [people, setPeople] = useState(2);
  const [includePhoto, setIncludePhoto] = useState(true);

  const [hotelLink, setHotelLink] = useState("");
  const [hotelCoord, setHotelCoord] = useState<LatLng | null>(null);
  const [hotelPending, setHotelPending] = useState(false);
  const [hotelResolving, setHotelResolving] = useState(false);
  const [stops, setStops] = useState<RouteStop[]>([]);

  const isOther = destId === OTHER;
  const selectedTour = tours.find((tour) => tour.id === destId) ?? null;

  const breakdown = useMemo(() => {
    if (!vehicle || !settings) return null;
    if (!isOther && selectedTour) {
      return calcRealTourTrip({
        oneWayKm: selectedTour.km,
        days,
        carDayRate: vehicle.day_rate,
        carKmPerLiter: vehicle.km_per_liter,
        fuelPricePerLiter: settings.fuel_price_per_liter,
        extraKmPerDay: settings.extra_km_per_day,
        includePhotographer: includePhoto,
        photographerDayRate: settings.photographer_day_rate,
      });
    }
    return null;
  }, [isOther, selectedTour, days, includePhoto, vehicle, settings]);

  const allResolved = isOther && hotelCoord && stops.length > 0 && stops.every((s) => s.coord);
  const routeEstimate = useMemo(() => {
    if (!allResolved || !hotelCoord) return null;
    const points = [hotelCoord, ...stops.map((s) => s.coord as LatLng), hotelCoord];
    return calcCustomRouteTrip(points);
  }, [allResolved, hotelCoord, stops]);

  async function handleHotelLinkChange(value: string) {
    setHotelLink(value);
    setHotelCoord(null);
    setHotelPending(false);
    if (!value) return;
    const direct = parseLatLngFromMapsUrl(value);
    if (direct) {
      setHotelCoord(direct);
      return;
    }
    if (isShortMapsLink(value)) {
      setHotelResolving(true);
      const resolved = await resolveMapsLink(value);
      setHotelResolving(false);
      if (resolved) setHotelCoord(resolved);
      else setHotelPending(true);
    }
  }

  function addStop() {
    setStops((prev) => [...prev, { id: crypto.randomUUID(), name: "", link: "", coord: null, pending: false, resolving: false }]);
  }
  function removeStop(id: string) {
    setStops((prev) => prev.filter((s) => s.id !== id));
  }
  async function handleStopLinkChange(id: string, value: string) {
    setStops((prev) => prev.map((s) => (s.id === id ? { ...s, link: value, coord: null, pending: false } : s)));
    if (!value) return;
    const direct = parseLatLngFromMapsUrl(value);
    if (direct) {
      setStops((prev) => prev.map((s) => (s.id === id ? { ...s, coord: direct } : s)));
      return;
    }
    if (isShortMapsLink(value)) {
      setStops((prev) => prev.map((s) => (s.id === id ? { ...s, resolving: true } : s)));
      const resolved = await resolveMapsLink(value);
      setStops((prev) =>
        prev.map((s) => (s.id === id ? { ...s, resolving: false, coord: resolved, pending: !resolved } : s)),
      );
    }
  }
  function updateStopName(id: string, name: string) {
    setStops((prev) => prev.map((s) => (s.id === id ? { ...s, name } : s)));
  }

  function handleSubmit() {
    if (isOther) {
      const lines = [
        `${t("planner.route.startHotel")}: ${hotelLink || "—"}`,
        ...stops.map((s, i) => `${i + 1}. ${s.name || t("planner.route.placeName")} — ${s.link || "—"}`),
        routeEstimate
          ? `${t("planner.route.estimatedDistance")}: ~${Math.round(routeEstimate.drivingKm)} km, ${t("planner.route.routeCharge")}: ${formatPrice(routeEstimate.fuelTotal)}`
          : t("planner.route.willConfirm"),
        `${t("planner.form.days")}: ${days}, ${t("planner.form.people")}: ${people}, ${t("planner.form.photo")}: ${includePhoto ? (lang === "th" ? "ใช่" : "yes") : (lang === "th" ? "ไม่" : "no")}`,
      ];
      booking.open({ pkgLabel: lang === "th" ? "ทริปที่ออกแบบเอง / ยังไม่แน่ใจ" : "Custom trip / Not sure yet", notes: lines.join("\n") });
    } else if (selectedTour) {
      const name = lang === "th" ? selectedTour.name_th : selectedTour.name_en;
      const total = breakdown ? formatPrice(breakdown.total) : "";
      booking.open({
        tourId: selectedTour.id,
        pkgLabel: name,
        notes: `${t("planner.readout.label")}: ${total} (${days} ${t("planner.readout.days")}, ${includePhoto ? t("planner.readout.photo") : ""})`.trim(),
      });
    }
  }

  return (
    <section id="planner" className="scroll-mt-20 bg-ink py-16 text-white">
      <div className="mx-auto max-w-[1220px] px-7">
        <div className="mb-8">
          <div className="text-sm font-semibold text-gold">{t("planner.tag")}</div>
          <h2 className="font-display text-3xl font-semibold">{t("planner.title")}</h2>
          <p className="mt-1 max-w-lg text-sm text-white/70">{t("planner.sub")}</p>
        </div>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.3fr_1fr]">
          <div className="rounded-2xl bg-white/5 p-6">
            <div className="text-xs font-semibold text-gold">{t("planner.form.tag")}</div>
            <h3 className="mt-1 font-display text-xl font-semibold">{t("planner.form.title")}</h3>
            <p className="mt-1 text-sm text-white/60">{t("planner.form.sub")}</p>

            <div className="mt-5">
              <label className="mb-1 block text-xs font-semibold text-white/70">{t("planner.form.dest")}</label>
              <select
                value={destId}
                onChange={(e) => setDestId(e.target.value)}
                className="w-full rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-sm"
              >
                {tours.map((tour) => (
                  <option key={tour.id} value={tour.id} className="text-ink">
                    {lang === "th" ? tour.name_th : tour.name_en} ({tour.km}km)
                  </option>
                ))}
                <option value={OTHER} className="text-ink">
                  {t("planner.customTrip")}
                </option>
              </select>
            </div>

            {isOther && (
              <div className="mt-4 rounded-xl border border-white/20 bg-white/5 p-4">
                <div className="mb-1 text-sm font-semibold">{t("planner.route.title")}</div>
                <div className="mb-3 text-xs text-white/60">{t("planner.route.sub2")}</div>
                <div className="mb-3">
                  <label className="mb-1 block text-xs text-white/70">🏨 {t("planner.route.hotelLink")}</label>
                  <input
                    value={hotelLink}
                    onChange={(e) => handleHotelLinkChange(e.target.value)}
                    placeholder={t("planner.route.mapsLinkPh")}
                    className="w-full rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-sm"
                  />
                  <div className="mt-1 text-xs text-white/60">
                    {hotelResolving
                      ? t("planner.route.resolving")
                      : hotelCoord
                        ? t("planner.route.locationFound")
                        : hotelPending
                          ? t("planner.route.locationPending")
                          : ""}
                  </div>
                </div>
                {stops.map((s, i) => (
                  <div key={s.id} className="mb-3 rounded-lg border border-white/15 p-3">
                    <div className="mb-2 flex items-center justify-between text-xs text-white/60">
                      <span>#{i + 1}</span>
                      <button type="button" onClick={() => removeStop(s.id)} className="text-white/50 hover:text-white">
                        ✕
                      </button>
                    </div>
                    <input
                      value={s.name}
                      onChange={(e) => updateStopName(s.id, e.target.value)}
                      placeholder={t("planner.route.placeName")}
                      className="mb-2 w-full rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-sm"
                    />
                    <input
                      value={s.link}
                      onChange={(e) => handleStopLinkChange(s.id, e.target.value)}
                      placeholder={t("planner.route.mapsLinkPh")}
                      className="w-full rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-sm"
                    />
                    <div className="mt-1 text-xs text-white/60">
                      {s.resolving
                        ? t("planner.route.resolving")
                        : s.coord
                          ? t("planner.route.locationFound")
                          : s.pending
                            ? t("planner.route.locationPending")
                            : ""}
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addStop}
                  className="rounded-lg border border-white/30 px-3 py-1.5 text-xs font-semibold"
                >
                  {t("planner.route.addStop")}
                </button>
                <div className="mt-3 text-xs text-white/60">
                  {allResolved
                    ? `${t("planner.route.estimatedDistance")}: ~${Math.round(routeEstimate!.drivingKm)} km`
                    : stops.length
                      ? t("planner.route.willConfirm")
                      : t("planner.route.linksNeeded")}
                </div>
              </div>
            )}

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-white/70">{t("planner.form.days")}</label>
                <input
                  type="number"
                  min={1}
                  max={14}
                  value={days}
                  onChange={(e) => setDays(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-white/70">{t("planner.form.people")}</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={people}
                  onChange={(e) => setPeople(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-sm"
                />
              </div>
            </div>

            {vehicle && (
              <div className="mt-4">
                <label className="mb-1 block text-xs font-semibold text-white/70">{t("planner.form.car")}</label>
                <div className="rounded-lg border border-white/25 bg-white/10 px-3 py-2.5 text-sm">
                  {lang === "th" ? vehicle.label_th : vehicle.label_en}
                </div>
                <div className="mt-1.5 text-xs text-white/50">{t("planner.form.capNote")}</div>
              </div>
            )}

            <label className="mt-4 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={includePhoto} onChange={(e) => setIncludePhoto(e.target.checked)} />
              {t("planner.form.photo")}
            </label>

            <button
              type="button"
              onClick={handleSubmit}
              className="mt-5 w-full rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-hover"
            >
              {t("planner.form.submit")}
            </button>
          </div>

          <div className="rounded-2xl bg-white/5 p-6">
            <div className="text-xs font-semibold text-white/60">{t("planner.readout.label")}</div>
            <div className="mt-1 font-display text-4xl font-semibold">
              {isOther
                ? routeEstimate
                  ? formatPrice(routeEstimate.fuelTotal)
                  : t("planner.route.tbc")
                : breakdown
                  ? formatPrice(breakdown.total)
                  : "—"}
            </div>
            {!isOther && breakdown && (
              <div className="mt-4 space-y-2 text-sm text-white/80">
                <div className="flex justify-between"><span>{t("planner.readout.car")}</span><span>{formatPrice(breakdown.carTotal)}</span></div>
                <div className="flex justify-between"><span>{t("planner.readout.fuel")}</span><span>{formatPrice(breakdown.fuelTotal)}</span></div>
                <div className="flex justify-between"><span>{t("planner.readout.photo")}</span><span>{includePhoto ? formatPrice(breakdown.photoTotal) : "—"}</span></div>
                <div className="flex justify-between"><span>{t("planner.readout.days")}</span><span>{days}</span></div>
              </div>
            )}
            <div className="mt-6 text-xs text-white/40">{t("planner.readout.note")}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
