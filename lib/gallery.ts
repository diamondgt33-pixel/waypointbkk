import type { Review, TourWithDetails } from "@/lib/types";

// Every real uploaded photo site-wide: tour covers, tour gallery photos, itinerary
// stop photos, and approved review photos — matches the prototype's collectAllPhotos().
export function collectAllPhotos(tours: TourWithDetails[], reviews: Review[]): string[] {
  const urls: string[] = [];
  for (const tour of tours) {
    if (tour.image_url) urls.push(tour.image_url);
    for (const p of tour.tour_photos) urls.push(p.url);
    for (const s of tour.tour_stops) if (s.image_url) urls.push(s.image_url);
  }
  for (const r of reviews) {
    if (r.approved) for (const url of r.photos) urls.push(url);
  }
  return urls.filter(Boolean);
}
