import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/serverClient";
import { getTourBySlug } from "@/lib/db/public";
import { TourDetail } from "@/components/public/TourDetail";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tour = await getTourBySlug(await supabaseServer(), slug);
  if (!tour) return {};
  return {
    title: `${tour.name_en} — WaypointBKK`,
    description: tour.desc_en,
    openGraph: tour.image_url ? { images: [tour.image_url] } : undefined,
  };
}

export default async function TourPage({ params }: Props) {
  const { slug } = await params;
  const tour = await getTourBySlug(await supabaseServer(), slug);
  if (!tour) notFound();

  return (
    <div className="mx-auto max-w-3xl px-7 py-12">
      <TourDetail tour={tour} />
    </div>
  );
}
