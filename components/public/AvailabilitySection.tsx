"use client";

import { useState } from "react";
import { useLang } from "@/lib/i18n/LangContext";
import { useBookingModal } from "@/lib/bookingModal";
import { MonthCalendar } from "@/components/shared/MonthCalendar";
import type { AvailabilityRow } from "@/lib/types";

export function AvailabilitySection({
  availability,
}: {
  availability: Record<string, AvailabilityRow["status"]>;
}) {
  const { t } = useLang();
  const booking = useBookingModal();
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));

  return (
    <section id="availability" className="scroll-mt-20 py-8">
      <div className="mx-auto max-w-[1220px] px-7">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-line bg-paper px-4 py-3 text-sm font-semibold"
        >
          <span>📅</span>
          <span>{t("cal.toggleLabel")}</span>
          <span className={`transition-transform ${open ? "rotate-180" : ""}`}>⌄</span>
        </button>
        {open && (
          <div className="mt-6">
            <div className="mb-4">
              <div className="text-sm font-semibold text-brand">{t("cal.tag")}</div>
              <h2 className="font-display text-2xl font-semibold text-ink">{t("cal.title")}</h2>
              <p className="mt-1 text-sm text-mute">{t("cal.sub")}</p>
            </div>
            <div className="mx-auto max-w-md rounded-2xl border border-line bg-paper p-5">
              <MonthCalendar
                month={month}
                onMonthChange={setMonth}
                getStatus={(key) => availability[key] ?? "open"}
                onDayClick={(key) => booking.open({ date: key })}
                clickableStatuses={["open"]}
              />
              <div className="mt-4 flex flex-wrap gap-3 text-xs text-mute">
                <span>🟢 {t("cal.legendOpen")}</span>
                <span>🟡 {t("cal.legendLimited")}</span>
                <span>🔴 {t("cal.legendFull")}</span>
                <span>⚪ {t("cal.legendBlocked")}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
