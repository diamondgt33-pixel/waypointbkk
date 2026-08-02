import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Database,
  Tour,
  TourPhoto,
  TourStop,
  TourWithDetails,
  HeroSlide,
  Package,
  Review,
  Vehicle,
  Settings,
  SectionVisibilityRow,
  AvailabilityRow,
} from "@/lib/types";

// Supabase's generic Database-typed client sometimes can't infer a precise Row type
// through our hand-written schema (falls back to `never`) — every read here casts the
// result to the known shape from lib/types.ts instead of fighting that inference.
type DB = SupabaseClient<Database>;

export async function listTours(client: DB): Promise<TourWithDetails[]> {
  const [{ data: tours }, { data: photos }, { data: stops }] = await Promise.all([
    client.from("tours").select("*").order("created_at", { ascending: true }),
    client.from("tour_photos").select("*").order("sort_order", { ascending: true }),
    client.from("tour_stops").select("*").order("sort_order", { ascending: true }),
  ]);
  const t = (tours ?? []) as Tour[];
  const p = (photos ?? []) as TourPhoto[];
  const s = (stops ?? []) as TourStop[];
  return t.map((tour) => ({
    ...tour,
    tour_photos: p.filter((x) => x.tour_id === tour.id),
    tour_stops: s.filter((x) => x.tour_id === tour.id),
  }));
}

export async function getTourBySlug(client: DB, slug: string): Promise<TourWithDetails | null> {
  const { data: tour } = await client.from("tours").select("*").eq("slug", slug).maybeSingle();
  if (!tour) return null;
  const t = tour as Tour;
  const [{ data: photos }, { data: stops }] = await Promise.all([
    client.from("tour_photos").select("*").eq("tour_id", t.id).order("sort_order", { ascending: true }),
    client.from("tour_stops").select("*").eq("tour_id", t.id).order("sort_order", { ascending: true }),
  ]);
  return {
    ...t,
    tour_photos: (photos ?? []) as TourPhoto[],
    tour_stops: (stops ?? []) as TourStop[],
  };
}

export async function listHeroSlides(client: DB): Promise<HeroSlide[]> {
  const { data } = await client.from("hero_slides").select("*").order("created_at", { ascending: true });
  return (data ?? []) as HeroSlide[];
}

export async function listPackages(client: DB): Promise<Package[]> {
  const { data } = await client.from("packages").select("*").order("created_at", { ascending: true });
  return (data ?? []) as Package[];
}

export async function listApprovedReviews(client: DB): Promise<Review[]> {
  const { data } = await client
    .from("reviews")
    .select("*")
    .eq("approved", true)
    .order("created_at", { ascending: false });
  return (data ?? []) as Review[];
}

export async function getSettings(client: DB): Promise<Settings | null> {
  const { data } = await client.from("settings").select("*").maybeSingle();
  return (data as unknown as Settings) ?? null;
}

export async function listVehicles(client: DB): Promise<Vehicle[]> {
  const { data } = await client.from("vehicles").select("*");
  return (data ?? []) as Vehicle[];
}

export async function getSectionVisibility(client: DB): Promise<Record<string, boolean>> {
  const { data } = await client.from("section_visibility").select("*");
  const rows = (data ?? []) as SectionVisibilityRow[];
  return Object.fromEntries(rows.map((r) => [r.section_id, r.visible]));
}

export async function getAvailabilityMap(client: DB): Promise<Record<string, AvailabilityRow["status"]>> {
  const { data } = await client.from("availability").select("*");
  const rows = (data ?? []) as AvailabilityRow[];
  return Object.fromEntries(rows.map((r) => [r.day, r.status]));
}
