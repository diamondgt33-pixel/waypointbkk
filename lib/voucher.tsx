"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { I18N } from "@/lib/i18n/site";
import { ADMIN_I18N } from "@/lib/i18n/admin";
import { formatPrice } from "@/lib/format";
import type { Booking, TourWithDetails } from "@/lib/types";
import type { Lang } from "@/lib/constants";

export interface VoucherData {
  booking: Booking;
  tour: TourWithDetails | null;
  lang: Lang;
}

interface VoucherContextValue {
  show: (data: VoucherData) => void;
}

const VoucherContext = createContext<VoucherContextValue | null>(null);

export function VoucherProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<VoucherData | null>(null);

  useEffect(() => {
    if (!data) return;
    document.body.classList.add("printing");
    window.print();
  }, [data]);

  useEffect(() => {
    const handler = () => document.body.classList.remove("printing");
    window.addEventListener("afterprint", handler);
    return () => window.removeEventListener("afterprint", handler);
  }, []);

  return (
    <VoucherContext.Provider value={{ show: (d) => setData({ ...d }) }}>
      {children}
      <div id="print-voucher">{data && <VoucherContent {...data} />}</div>
    </VoucherContext.Provider>
  );
}

export function useVoucher() {
  const ctx = useContext(VoucherContext);
  if (!ctx) throw new Error("useVoucher must be used within VoucherProvider");
  return ctx;
}

function VoucherContent({ booking, tour, lang }: VoucherData) {
  const v = ADMIN_I18N[lang].voucher;
  const policy = I18N[lang].policy;
  const remaining = Math.max(0, booking.total_price - booking.deposit_paid);
  const stops = tour?.tour_stops ?? [];
  const tourName = tour ? (lang === "th" ? tour.name_th : tour.name_en) : "";
  const tourDesc = tour ? (lang === "th" ? tour.desc_th : tour.desc_en) : "";

  return (
    <div className="voucher-inner">
      <h1>WaypointBKK</h1>
      <div className="vsub">
        {v.ref}: {booking.id.slice(0, 10).toUpperCase()}
      </div>

      <h2>{v.customer}</h2>
      <div className="voucher-grid">
        <div><span>{v.customer}</span>{booking.name}</div>
        <div><span>{v.phone}</span>{booking.phone}</div>
        <div><span>Email</span>{booking.email}</div>
      </div>

      <h2>{v.tripDetails}</h2>
      <div className="voucher-grid">
        <div><span>{v.date}</span>{booking.date}</div>
        <div><span>{v.travelers}</span>{booking.people}</div>
      </div>
      {booking.notes && (
        <div className="voucher-grid">
          <div style={{ gridColumn: "1 / -1" }}><span>{v.notes}</span>{booking.notes}</div>
        </div>
      )}
      {tourName && <p style={{ marginTop: 8 }}>{tourDesc}</p>}

      <h2>{v.itinerary}</h2>
      {stops.length ? (
        stops.map((s) => (
          <div className="voucher-stop" key={s.id}>
            <b>{s.time}</b>
            <span>{lang === "th" ? s.name_th : s.name_en}</span>
          </div>
        ))
      ) : (
        <p>{v.noMatch}</p>
      )}

      <h2>{v.rules}</h2>
      <ul className="voucher-rules">
        {policy.rulesText.split("\n").map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>

      <h2>{v.payment}</h2>
      {booking.total_price > 0 ? (
        <table className="voucher-pay-table">
          <tbody>
            <tr className="total"><td>{v.total}</td><td>{formatPrice(booking.total_price)}</td></tr>
            <tr><td>{v.deposit}</td><td>{formatPrice(booking.deposit_paid)}</td></tr>
            <tr><td>{v.remaining}</td><td>{formatPrice(remaining)}</td></tr>
          </tbody>
        </table>
      ) : (
        <p>{v.pending}</p>
      )}

      <div className="voucher-footer">{policy.voucherFooter}</div>
    </div>
  );
}
