"use client";

import { useEffect, useState } from "react";
import { useAdminLang } from "@/lib/i18n/AdminLangContext";
import { supabaseBrowser } from "@/lib/supabase/browserClient";
import { MonthCalendar } from "@/components/shared/MonthCalendar";
import { AVAILABILITY_CYCLE, type AvailabilityStatus } from "@/lib/constants";
import type { AvailabilityRow } from "@/lib/types";

export default function CalendarAdminPage() {
  const { at } = useAdminLang();
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [availability, setAvailability] = useState<Record<string, AvailabilityStatus>>({});

  async function reload() {
    const { data } = await supabaseBrowser().from("availability").select("*");
    const rows = (data ?? []) as AvailabilityRow[];
    setAvailability(Object.fromEntries(rows.map((r) => [r.day, r.status])));
  }
  useEffect(() => {
    reload();
  }, []);

  async function cycleDay(key: string, current: "open" | AvailabilityStatus) {
    const idx = AVAILABILITY_CYCLE.indexOf(current);
    const next = AVAILABILITY_CYCLE[(idx + 1) % AVAILABILITY_CYCLE.length];
    if (next === "open") {
      setAvailability((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
      await supabaseBrowser().from("availability").delete().eq("day", key);
    } else {
      setAvailability((prev) => ({ ...prev, [key]: next }));
      await supabaseBrowser().from("availability").upsert({ day: key, status: next } as never);
    }
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink">{at("calendar.title")}</h1>
      <p className="mt-1 max-w-xl text-sm text-mute">{at("calendar.sub")}</p>
      <div className="mt-5 max-w-md rounded-2xl border border-line bg-paper p-5">
        <MonthCalendar
          month={month}
          onMonthChange={setMonth}
          getStatus={(key) => availability[key] ?? "open"}
          onDayClick={(key, status) => cycleDay(key, status)}
          clickableStatuses={["open", "limited", "full", "blocked"]}
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-mute">
        <span>🟢 {at("calendar.open")}</span>
        <span>🟡 {at("calendar.limited")}</span>
        <span>🔴 {at("calendar.full")}</span>
        <span>⚪ {at("calendar.blocked")}</span>
      </div>
    </div>
  );
}
