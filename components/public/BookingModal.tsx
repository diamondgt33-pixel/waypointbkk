"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n/LangContext";
import { useBookingModal } from "@/lib/bookingModal";
import { useSiteData } from "@/lib/siteData";
import { useVoucher } from "@/lib/voucher";
import { supabaseBrowser } from "@/lib/supabase/browserClient";
import type { Booking } from "@/lib/types";

const CUSTOM_LABEL_EN = "Custom trip / Not sure yet";
const CUSTOM_LABEL_TH = "ทริปที่ออกแบบเอง / ยังไม่แน่ใจ";

export function BookingModal() {
  const { lang, t } = useLang();
  const { isOpen, prefill, close } = useBookingModal();
  const { tours } = useSiteData();
  const voucher = useVoucher();

  const [tourId, setTourId] = useState<string>("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState("");
  const [people, setPeople] = useState(2);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTourId(prefill?.tourId ?? "");
    setDate(prefill?.date ?? "");
    setNotes(prefill?.notes ?? "");
    setName("");
    setPhone("");
    setEmail("");
    setPeople(2);
    setConfirmedBooking(null);
  }, [isOpen, prefill]);

  if (!isOpen) return null;

  const selectedTour = tours.find((tour) => tour.id === tourId);
  const pkgLabel =
    prefill?.pkgLabel ?? (selectedTour ? (lang === "th" ? selectedTour.name_th : selectedTour.name_en) : "");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const booking: Booking = {
      id: crypto.randomUUID(),
      name,
      phone,
      email,
      date,
      people,
      notes,
      tour_id: tourId || null,
      pkg_label: pkgLabel || (lang === "th" ? CUSTOM_LABEL_TH : CUSTOM_LABEL_EN),
      status: "new",
      lang,
      source: "website",
      created_at: new Date().toISOString(),
      total_price: 0,
      deposit_paid: 0,
      closed: false,
      cost_electricity: 0,
      cost_entrance: 0,
      cost_water_snacks: 0,
      cost_other: 0,
    };
    // Insert without .select() — anon has no SELECT policy on bookings (customers
    // can't read back others' bookings); the client already holds the full row it
    // just built, which is all the confirmation screen / voucher need.
    const { error } = await supabaseBrowser().from("bookings").insert(booking as never);
    setSubmitting(false);
    if (!error) setConfirmedBooking(booking);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 md:items-center" onClick={close}>
      <div className="relative w-full max-w-md rounded-2xl bg-paper p-6 shadow-brand" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={close} className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-paper-dim text-lg">
          ✕
        </button>

        {!confirmedBooking ? (
          <>
            <h3 className="font-display text-xl font-semibold text-ink">{t("modal.title")}</h3>
            <p className="mt-1 text-sm text-mute">{t("modal.sub")}</p>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-mute">{t("modal.tour")}</label>
                <select
                  required
                  value={tourId}
                  onChange={(e) => setTourId(e.target.value)}
                  className="w-full rounded-lg border border-line px-3 py-2 text-sm"
                >
                  <option value="">{lang === "th" ? CUSTOM_LABEL_TH : CUSTOM_LABEL_EN}</option>
                  {tours.map((tour) => (
                    <option key={tour.id} value={tour.id}>
                      {lang === "th" ? tour.name_th : tour.name_en}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mute">{t("modal.name")}</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-line px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mute">{t("modal.phone")}</label>
                <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border border-line px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mute">{t("modal.email")}</label>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-line px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-mute">{t("modal.date")}</label>
                  <input required type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-lg border border-line px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-mute">{t("modal.people")}</label>
                  <input required type="number" min={1} max={5} value={people} onChange={(e) => setPeople(parseInt(e.target.value) || 1)} className="w-full rounded-lg border border-line px-3 py-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-mute">{t("modal.notes")}</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="w-full rounded-lg border border-line px-3 py-2 text-sm" />
              </div>
              <button type="submit" disabled={submitting} className="w-full rounded-full bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-60">
                {t("modal.submit")}
              </button>
            </form>
          </>
        ) : (
          <div className="py-4 text-center">
            <div className="mb-3 text-4xl">✓</div>
            <h3 className="font-display text-xl font-semibold text-ink">{t("modal.confirmTitle")}</h3>
            <p className="mt-1 text-sm text-mute">{t("modal.confirmSub")}</p>
            <button
              type="button"
              onClick={() => voucher.show({ booking: confirmedBooking, tour: selectedTour ?? null, lang })}
              className="mt-5 w-full rounded-full bg-gold px-4 py-3 text-sm font-semibold text-ink"
            >
              {t("modal.downloadPdf")}
            </button>
            <button type="button" onClick={close} className="mt-2 w-full rounded-full border border-line px-4 py-3 text-sm font-semibold">
              {t("modal.close")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
