"use client";

import { useEffect, useMemo, useState } from "react";
import { useAdminLang } from "@/lib/i18n/AdminLangContext";
import { supabaseBrowser } from "@/lib/supabase/browserClient";
import { formatPrice } from "@/lib/format";
import type { Booking } from "@/lib/types";

type Period = "today" | "thisWeek" | "thisMonth" | "thisYear" | "allTime";

function getRange(period: Period): { start: Date; end: Date } | null {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
  if (period === "today") return { start, end };
  if (period === "thisWeek") {
    const s = new Date(start);
    s.setDate(s.getDate() - s.getDay());
    const e = new Date(s);
    e.setDate(e.getDate() + 6);
    e.setHours(23, 59, 59);
    return { start: s, end: e };
  }
  if (period === "thisMonth") {
    return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59) };
  }
  if (period === "thisYear") {
    return { start: new Date(now.getFullYear(), 0, 1), end: new Date(now.getFullYear(), 11, 31, 23, 59, 59) };
  }
  return null;
}

function bookingCost(b: Booking) {
  return b.cost_electricity + b.cost_entrance + b.cost_water_snacks + b.cost_other;
}

export default function ReportsAdminPage() {
  const { at } = useAdminLang();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [period, setPeriod] = useState<Period>("thisMonth");

  useEffect(() => {
    supabaseBrowser().from("bookings").select("*").then(({ data }) => setBookings((data ?? []) as Booking[]));
  }, []);

  const { inRange, closedInRange, revenue, cost } = useMemo(() => {
    const range = getRange(period);
    const inRange = bookings.filter((b) => {
      const d = new Date(b.date + "T12:00:00");
      return !range || (d >= range.start && d <= range.end);
    });
    const closedInRange = inRange.filter((b) => b.closed);
    const revenue = inRange.reduce((sum, b) => sum + (b.total_price || 0), 0);
    const cost = closedInRange.reduce((sum, b) => sum + bookingCost(b), 0);
    return { inRange, closedInRange, revenue, cost };
  }, [bookings, period]);

  const profit = revenue - cost;
  const PERIODS: Period[] = ["today", "thisWeek", "thisMonth", "thisYear", "allTime"];

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink">{at("reports.title")}</h1>
      <p className="mt-1 max-w-xl text-sm text-mute">{at("reports.sub")}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {PERIODS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPeriod(p)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${period === p ? "border-brand bg-brand text-white" : "border-line bg-paper"}`}
          >
            {at(`reports.${p}`)}
          </button>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-5">
        <Stat label={at("reports.totalRevenue")} value={formatPrice(revenue)} />
        <Stat label={at("reports.totalCost")} value={formatPrice(cost)} />
        <Stat label={at("reports.netProfit")} value={formatPrice(profit)} highlight={profit >= 0 ? "pos" : "neg"} />
        <Stat label={at("reports.tripsCount")} value={String(inRange.length)} />
        <Stat label={at("reports.closedCount")} value={String(closedInRange.length)} />
      </div>

      <h2 className="mt-8 mb-3 text-sm font-semibold text-ink">{at("reports.breakdownTitle")}</h2>
      {closedInRange.length === 0 ? (
        <p className="text-sm text-mute">{at("reports.noData")}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-paper">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs text-mute">
                <th className="p-3">{at("dash.thDate")}</th>
                <th className="p-3">{at("bookings.thTour")}</th>
                <th className="p-3">{at("reports.revenue")}</th>
                <th className="p-3">{at("reports.cost")}</th>
                <th className="p-3">{at("reports.profit")}</th>
              </tr>
            </thead>
            <tbody>
              {closedInRange.map((b) => (
                <tr key={b.id} className="border-b border-line last:border-0">
                  <td className="p-3">{b.date}</td>
                  <td className="p-3">{b.pkg_label}</td>
                  <td className="p-3">{formatPrice(b.total_price)}</td>
                  <td className="p-3">{formatPrice(bookingCost(b))}</td>
                  <td className="p-3">{formatPrice(b.total_price - bookingCost(b))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: "pos" | "neg" }) {
  return (
    <div className="rounded-xl border border-line bg-paper p-4">
      <div className={`text-xl font-semibold ${highlight === "pos" ? "text-green-700" : highlight === "neg" ? "text-clay" : "text-brand"}`}>{value}</div>
      <div className="mt-1 text-xs text-mute">{label}</div>
    </div>
  );
}
