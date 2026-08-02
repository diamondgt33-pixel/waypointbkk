"use client";

import { useEffect, useState } from "react";
import { useAdminLang } from "@/lib/i18n/AdminLangContext";
import { supabaseBrowser } from "@/lib/supabase/browserClient";
import { useVoucher } from "@/lib/voucher";
import { getTourBySlug } from "@/lib/db/public";
import { BOOKING_STATUSES, ADMIN_BOOKING_SOURCES } from "@/lib/constants";
import type { Booking, Tour } from "@/lib/types";

const SRC_LABEL: Record<string, string> = {
  website: "srcWebsite", phone: "srcPhone", line: "srcLine", facebook: "srcFacebook",
  whatsapp: "srcWhatsapp", walkin: "srcWalkin", other: "srcOther",
};

export default function BookingsPage() {
  const { at } = useAdminLang();
  const voucher = useVoucher();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [tours, setTours] = useState<Tour[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [closeTripId, setCloseTripId] = useState<string | null>(null);

  async function reload() {
    const client = supabaseBrowser();
    const [{ data: b }, { data: t }] = await Promise.all([
      client.from("bookings").select("*").order("created_at", { ascending: false }),
      client.from("tours").select("*"),
    ]);
    setBookings((b ?? []) as Booking[]);
    setTours((t ?? []) as Tour[]);
  }
  useEffect(() => {
    reload();
  }, []);

  async function updateField(id: string, patch: Partial<Booking>) {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
    await supabaseBrowser().from("bookings").update(patch as never).eq("id", id);
  }

  async function handlePrint(b: Booking) {
    const tour = b.tour_id ? tours.find((t) => t.id === b.tour_id) : null;
    let full = null;
    if (tour) full = await getTourBySlug(supabaseBrowser(), tour.slug);
    voucher.show({ booking: b, tour: full, lang: "en" });
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink">{at("bookings.title")}</h1>
        <button type="button" onClick={() => setShowAdd(true)} className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white">
          {at("manualBooking.addBtn")}
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-line bg-paper">
        <table className="w-full min-w-[1100px] text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs text-mute">
              <th className="p-3">{at("dash.thName")}</th>
              <th className="p-3">{at("bookings.thPhone")}</th>
              <th className="p-3">{at("dash.thDate")}</th>
              <th className="p-3">{at("dash.thTravelers")}</th>
              <th className="p-3">{at("bookings.thTour")}</th>
              <th className="p-3">{at("bookings.thSource")}</th>
              <th className="p-3">{at("bookings.thNotes")}</th>
              <th className="p-3">{at("dash.thStatus")}</th>
              <th className="p-3">{at("bookings.thTotal")}</th>
              <th className="p-3">{at("bookings.thDeposit")}</th>
              <th className="p-3">{at("bookings.thVoucher")}</th>
              <th className="p-3">{at("bookings.thClose")}</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id} className="border-b border-line align-top last:border-0">
                <td className="p-3">{b.name}<div className="text-xs text-mute">{b.email}</div></td>
                <td className="p-3">{b.phone}</td>
                <td className="p-3">{b.date}</td>
                <td className="p-3">{b.people}</td>
                <td className="p-3 max-w-[160px]">{b.pkg_label}</td>
                <td className="p-3">
                  <span className="rounded-full bg-paper-dim px-2 py-0.5 text-xs">{at(`bookings.${SRC_LABEL[b.source]}`)}</span>
                </td>
                <td className="max-w-[180px] p-3 text-xs text-mute">{b.notes}</td>
                <td className="p-3">
                  <select
                    value={b.status}
                    onChange={(e) => updateField(b.id, { status: e.target.value as Booking["status"] })}
                    className="rounded border border-line px-1.5 py-1 text-xs"
                  >
                    {BOOKING_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td className="p-3">
                  <input
                    type="number"
                    defaultValue={b.total_price}
                    onBlur={(e) => updateField(b.id, { total_price: parseInt(e.target.value) || 0 })}
                    className="w-20 rounded border border-line px-1.5 py-1 text-xs"
                  />
                </td>
                <td className="p-3">
                  <input
                    type="number"
                    defaultValue={b.deposit_paid}
                    onBlur={(e) => updateField(b.id, { deposit_paid: parseInt(e.target.value) || 0 })}
                    className="w-20 rounded border border-line px-1.5 py-1 text-xs"
                  />
                </td>
                <td className="p-3">
                  <button type="button" onClick={() => handlePrint(b)} className="rounded border border-line px-2 py-1 text-xs">
                    {at("bookings.printBtn")}
                  </button>
                </td>
                <td className="p-3">
                  {b.closed ? (
                    <div className="flex flex-col gap-1">
                      <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800">{at("bookings.closedBadge")}</span>
                      <button type="button" onClick={() => setCloseTripId(b.id)} className="text-xs text-brand underline">
                        {at("bookings.editCosts")}
                      </button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => setCloseTripId(b.id)} className="rounded border border-line px-2 py-1 text-xs">
                      {at("bookings.closeBtn")}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAdd && <AddBookingModal tours={tours} onClose={() => setShowAdd(false)} onSaved={reload} />}
      {closeTripId && (
        <CloseTripModal
          booking={bookings.find((b) => b.id === closeTripId)!}
          onClose={() => setCloseTripId(null)}
          onSaved={reload}
        />
      )}
    </div>
  );
}

function AddBookingModal({ tours, onClose, onSaved }: { tours: Tour[]; onClose: () => void; onSaved: () => void }) {
  const { at } = useAdminLang();
  const [source, setSource] = useState<string>("phone");
  const [tourId, setTourId] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState("");
  const [people, setPeople] = useState(2);
  const [notes, setNotes] = useState("");
  const [totalPrice, setTotalPrice] = useState(0);
  const [depositPaid, setDepositPaid] = useState(0);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const tour = tours.find((t) => t.id === tourId);
    const row = {
      id: crypto.randomUUID(),
      name, phone, email, date, people, notes,
      tour_id: tourId || null,
      pkg_label: tour ? tour.name_en : "Custom trip / Not sure yet",
      status: "confirmed",
      lang: "en",
      source,
      created_at: new Date().toISOString(),
      total_price: totalPrice,
      deposit_paid: depositPaid,
      closed: false,
      cost_electricity: 0, cost_entrance: 0, cost_water_snacks: 0, cost_other: 0,
    };
    await supabaseBrowser().from("bookings").insert(row as never);
    setSaving(false);
    onSaved();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-2xl bg-paper p-6" onClick={(e) => e.stopPropagation()}>
        <h3 className="font-display text-lg font-semibold">{at("manualBooking.title")}</h3>
        <p className="mt-1 text-sm text-mute">{at("manualBooking.sub")}</p>
        <form onSubmit={handleSave} className="mt-4 space-y-3 text-sm">
          <div>
            <label className="mb-1 block text-xs font-semibold text-mute">{at("manualBooking.source")}</label>
            <select value={source} onChange={(e) => setSource(e.target.value)} className="w-full rounded-lg border border-line px-3 py-2">
              {ADMIN_BOOKING_SOURCES.map((s) => (
                <option key={s} value={s}>{at(`bookings.${SRC_LABEL[s]}`)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-mute">{at("manualBooking.tourLabel")}</label>
            <select value={tourId} onChange={(e) => setTourId(e.target.value)} className="w-full rounded-lg border border-line px-3 py-2">
              <option value="">Custom trip / Not sure yet</option>
              {tours.map((t) => (
                <option key={t.id} value={t.id}>{t.name_en}</option>
              ))}
            </select>
          </div>
          <input required placeholder={at("dash.thName")} value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-line px-3 py-2" />
          <input required placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border border-line px-3 py-2" />
          <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-line px-3 py-2" />
          <div className="grid grid-cols-2 gap-2">
            <input required type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded-lg border border-line px-3 py-2" />
            <input required type="number" min={1} value={people} onChange={(e) => setPeople(parseInt(e.target.value) || 1)} className="rounded-lg border border-line px-3 py-2" />
          </div>
          <textarea placeholder={at("bookings.thNotes")} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-lg border border-line px-3 py-2" />
          <div className="grid grid-cols-2 gap-2">
            <input type="number" placeholder={at("bookings.thTotal")} value={totalPrice} onChange={(e) => setTotalPrice(parseInt(e.target.value) || 0)} className="rounded-lg border border-line px-3 py-2" />
            <input type="number" placeholder={at("bookings.thDeposit")} value={depositPaid} onChange={(e) => setDepositPaid(parseInt(e.target.value) || 0)} className="rounded-lg border border-line px-3 py-2" />
          </div>
          <button type="submit" disabled={saving} className="w-full rounded-full bg-brand px-4 py-2.5 font-semibold text-white disabled:opacity-60">
            {at("manualBooking.save")}
          </button>
        </form>
      </div>
    </div>
  );
}

function CloseTripModal({ booking, onClose, onSaved }: { booking: Booking; onClose: () => void; onSaved: () => void }) {
  const { at } = useAdminLang();
  const [electricity, setElectricity] = useState(booking.cost_electricity);
  const [entrance, setEntrance] = useState(booking.cost_entrance);
  const [water, setWater] = useState(booking.cost_water_snacks);
  const [other, setOther] = useState(booking.cost_other);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await supabaseBrowser()
      .from("bookings")
      .update({
        closed: true,
        cost_electricity: electricity,
        cost_entrance: entrance,
        cost_water_snacks: water,
        cost_other: other,
      } as never)
      .eq("id", booking.id);
    setSaving(false);
    onSaved();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl bg-paper p-6" onClick={(e) => e.stopPropagation()}>
        <h3 className="font-display text-lg font-semibold">{at("closeTrip.title")}</h3>
        <p className="mt-1 text-sm text-mute">{at("closeTrip.sub")}</p>
        <form onSubmit={handleSave} className="mt-4 space-y-3 text-sm">
          <div><label className="mb-1 block text-xs font-semibold text-mute">{at("closeTrip.electricity")}</label>
            <input type="number" value={electricity} onChange={(e) => setElectricity(parseInt(e.target.value) || 0)} className="w-full rounded-lg border border-line px-3 py-2" /></div>
          <div><label className="mb-1 block text-xs font-semibold text-mute">{at("closeTrip.entrance")}</label>
            <input type="number" value={entrance} onChange={(e) => setEntrance(parseInt(e.target.value) || 0)} className="w-full rounded-lg border border-line px-3 py-2" /></div>
          <div><label className="mb-1 block text-xs font-semibold text-mute">{at("closeTrip.water")}</label>
            <input type="number" value={water} onChange={(e) => setWater(parseInt(e.target.value) || 0)} className="w-full rounded-lg border border-line px-3 py-2" /></div>
          <div><label className="mb-1 block text-xs font-semibold text-mute">{at("closeTrip.other")}</label>
            <input type="number" value={other} onChange={(e) => setOther(parseInt(e.target.value) || 0)} className="w-full rounded-lg border border-line px-3 py-2" /></div>
          <button type="submit" disabled={saving} className="w-full rounded-full bg-brand px-4 py-2.5 font-semibold text-white disabled:opacity-60">
            {at("closeTrip.save")}
          </button>
        </form>
      </div>
    </div>
  );
}
