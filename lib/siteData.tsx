"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browserClient";
import {
  listTours,
  listHeroSlides,
  listPackages,
  listApprovedReviews,
  getSettings,
  listVehicles,
  getSectionVisibility,
  getAvailabilityMap,
} from "@/lib/db/public";
import type {
  TourWithDetails,
  HeroSlide,
  Package,
  Review,
  Settings,
  Vehicle,
  AvailabilityRow,
} from "@/lib/types";

interface SiteData {
  tours: TourWithDetails[];
  hero: HeroSlide[];
  packages: Package[];
  reviews: Review[];
  settings: Settings | null;
  vehicles: Vehicle[];
  sections: Record<string, boolean>;
  availability: Record<string, AvailabilityRow["status"]>;
  loading: boolean;
  refetchReviews: () => Promise<void>;
  refetchAvailability: () => Promise<void>;
}

const SiteDataContext = createContext<SiteData | null>(null);

export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const [tours, setTours] = useState<TourWithDetails[]>([]);
  const [hero, setHero] = useState<HeroSlide[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [sections, setSections] = useState<Record<string, boolean>>({});
  const [availability, setAvailability] = useState<Record<string, AvailabilityRow["status"]>>({});
  const [loading, setLoading] = useState(true);

  const refetchReviews = useCallback(async () => {
    setReviews(await listApprovedReviews(supabaseBrowser()));
  }, []);
  const refetchAvailability = useCallback(async () => {
    setAvailability(await getAvailabilityMap(supabaseBrowser()));
  }, []);

  useEffect(() => {
    const client = supabaseBrowser();
    Promise.all([
      listTours(client),
      listHeroSlides(client),
      listPackages(client),
      listApprovedReviews(client),
      getSettings(client),
      listVehicles(client),
      getSectionVisibility(client),
      getAvailabilityMap(client),
    ]).then(([t, h, p, r, s, v, sec, avail]) => {
      setTours(t);
      setHero(h);
      setPackages(p);
      setReviews(r);
      setSettings(s);
      setVehicles(v);
      setSections(sec);
      setAvailability(avail);
      setLoading(false);
    });
  }, []);

  const value = useMemo(
    () => ({
      tours,
      hero,
      packages,
      reviews,
      settings,
      vehicles,
      sections,
      availability,
      loading,
      refetchReviews,
      refetchAvailability,
    }),
    [tours, hero, packages, reviews, settings, vehicles, sections, availability, loading, refetchReviews, refetchAvailability],
  );

  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>;
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error("useSiteData must be used within SiteDataProvider");
  return ctx;
}

export function isSectionVisible(sections: Record<string, boolean>, id: string) {
  return sections[id] !== false;
}
