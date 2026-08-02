"use client";

import { useLang } from "@/lib/i18n/LangContext";

const ITEMS = [
  { icon: "🚙", key: 1 },
  { icon: "📷", key: 2 },
  { icon: "🎥", key: 3 },
  { icon: "💧", key: 4 },
  { icon: "🏨", key: 5 },
  { icon: "🛣️", key: 6 },
  { icon: "💬", key: 7 },
  { icon: "⭐", key: 8 },
  { icon: "👨‍👩‍👧", key: 9 },
];

export function WhySection() {
  const { t } = useLang();
  return (
    <section id="whyus" className="scroll-mt-20 bg-paper-dim py-16">
      <div className="mx-auto max-w-[1220px] px-7">
        <h2 className="mb-8 font-display text-3xl font-semibold text-ink">{t("why.title")}</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ITEMS.map((item) => (
            <div key={item.key} className="rounded-xl bg-paper p-5">
              <div className="mb-2 text-2xl">{item.icon}</div>
              <h4 className="font-semibold text-ink">{t(`why.i${item.key}t`)}</h4>
              <p className="mt-1 text-sm text-mute">{t(`why.i${item.key}d`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
