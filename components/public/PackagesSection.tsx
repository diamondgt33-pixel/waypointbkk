"use client";

import { useLang } from "@/lib/i18n/LangContext";
import { useBookingModal } from "@/lib/bookingModal";
import { formatPrice } from "@/lib/format";
import type { Package } from "@/lib/types";

export function PackagesSection({ packages }: { packages: Package[] }) {
  const { lang, t } = useLang();
  const booking = useBookingModal();
  if (!packages.length) return null;

  return (
    <section id="packages" className="scroll-mt-20 py-16">
      <div className="mx-auto max-w-[1220px] px-7">
        <div className="mb-8">
          <div className="text-sm font-semibold text-brand">{t("packages.tag")}</div>
          <h2 className="font-display text-3xl font-semibold text-ink">{t("packages.title")}</h2>
          <p className="mt-1 text-sm text-mute">{t("packages.sub")}</p>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {packages.map((pkg) => {
            const name = lang === "th" ? pkg.name_th : pkg.name_en;
            const desc = lang === "th" ? pkg.desc_th : pkg.desc_en;
            const unit = lang === "th" ? pkg.unit_th : pkg.unit_en;
            const features = lang === "th" ? pkg.features_th : pkg.features_en;
            return (
              <div
                key={pkg.id}
                className={`rounded-2xl border p-6 ${pkg.featured ? "border-brand bg-paper shadow-brand" : "border-line bg-paper"}`}
              >
                {pkg.featured && (
                  <span className="mb-2 inline-block rounded-full bg-gold px-2.5 py-0.5 text-xs font-semibold text-ink">
                    ★ {lang === "th" ? "แนะนำ" : "Featured"}
                  </span>
                )}
                <h3 className="font-display text-xl font-semibold text-ink">{name}</h3>
                <div className="mt-2">
                  <span className="font-display text-2xl font-semibold text-brand">
                    {formatPrice(pkg.price_thb)}
                  </span>
                  <span className="text-sm text-mute"> {unit}</span>
                </div>
                <p className="mt-2 text-sm text-mute">{desc}</p>
                <ul className="mt-4 space-y-1.5 text-sm text-text">
                  {features.map((f, i) => (
                    <li key={i}>✓ {f}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => booking.open({ pkgLabel: name })}
                  className="mt-5 w-full rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
                >
                  {t("modal.submit")}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
