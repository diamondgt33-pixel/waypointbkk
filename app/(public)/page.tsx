"use client";

import { useState } from "react";
import { useLang } from "@/lib/i18n/LangContext";
import { useSiteData, isSectionVisible } from "@/lib/siteData";
import { Hero } from "@/components/public/Hero";
import { AvailabilitySection } from "@/components/public/AvailabilitySection";
import { TourGrid } from "@/components/public/TourGrid";
import { WhySection } from "@/components/public/WhySection";
import { PromoSection } from "@/components/public/PromoSection";
import { ReviewsSection } from "@/components/public/ReviewsSection";
import { TrustSection } from "@/components/public/TrustSection";
import { PackagesSection } from "@/components/public/PackagesSection";
import { TripBuilder } from "@/components/public/TripBuilder";
import { NewsletterSection } from "@/components/public/NewsletterSection";

export default function HomePage() {
  const { t } = useLang();
  const { tours, hero, packages, reviews, settings, vehicles, sections, availability, loading } = useSiteData();
  const [destQuery, setDestQuery] = useState("");

  if (loading) {
    return <div className="flex h-[60vh] items-center justify-center text-mute">Loading…</div>;
  }

  const suv = vehicles.find((v) => v.slug === "suv") ?? vehicles[0] ?? null;
  const visible = (id: string) => isSectionVisible(sections, id);

  return (
    <>
      {visible("hero") && <Hero slides={hero} />}

      <div className="mx-auto -mt-8 max-w-[1220px] px-7">
        <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-line bg-paper p-4 shadow-brand">
          <div className="flex-1 min-w-[180px]">
            <label className="mb-1 block text-xs font-semibold text-mute">{t("search.dest")}</label>
            <input
              value={destQuery}
              onChange={(e) => setDestQuery(e.target.value)}
              placeholder={t("search.destPh")}
              className="w-full rounded-lg border border-line px-3 py-2 text-sm"
            />
          </div>
          <a
            href="#tours"
            className="rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
          >
            {t("search.btn")}
          </a>
        </div>
      </div>

      {visible("availability") && <AvailabilitySection availability={availability} />}
      {visible("tours") && <TourGrid tours={tours} destQuery={destQuery} />}
      {visible("whyus") && <WhySection />}
      {visible("promo") && <PromoSection tours={tours} reviews={reviews} vehicle={suv} />}
      {visible("reviews") && <ReviewsSection reviews={reviews} />}
      {visible("trust") && <TrustSection />}
      <PackagesSection packages={packages} />
      {visible("planner") && <TripBuilder tours={tours} settings={settings} vehicle={suv} />}
      {visible("newsletter") && <NewsletterSection />}
    </>
  );
}
