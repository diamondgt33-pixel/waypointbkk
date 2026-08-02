"use client";

import { useLang } from "@/lib/i18n/LangContext";

const ITEMS = [
  { icon: "✅", key: 1 },
  { icon: "🗓️", key: 2 },
  { icon: "🔒", key: 3 },
  { icon: "💰", key: 4 },
];

export function TrustSection() {
  const { t } = useLang();
  return (
    <div className="trust-strip border-y border-line bg-paper-dim py-8">
      <div className="mx-auto grid max-w-[1220px] grid-cols-1 gap-6 px-7 sm:grid-cols-2 lg:grid-cols-4">
        {ITEMS.map((item) => (
          <div key={item.key} className="flex items-start gap-3">
            <div className="text-2xl">{item.icon}</div>
            <div>
              <b className="block text-sm text-ink">{t(`trust.i${item.key}t`)}</b>
              <span className="text-xs text-mute">{t(`trust.i${item.key}d`)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
