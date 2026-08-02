import type { LatLng } from "@/lib/pricing";

const PATTERNS = [
  /@(-?\d+\.\d+),(-?\d+\.\d+)/, // .../@13.7563,100.5018,15z/...
  /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/, // place-detail encoded coords
  /[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/, // ?q=13.75,100.50
  /[?&]ll=(-?\d+\.\d+),(-?\d+\.\d+)/, // ?ll=13.75,100.50
];

export function parseLatLngFromMapsUrl(url: string): LatLng | null {
  for (const re of PATTERNS) {
    const m = url.match(re);
    if (m) return { lat: parseFloat(m[1]), lng: parseFloat(m[2]) };
  }
  return null;
}

export function isShortMapsLink(url: string): boolean {
  return /maps\.app\.goo\.gl|goo\.gl\/maps/.test(url);
}

// Resolves a Google Maps link to coordinates. Full links resolve instantly client-side;
// short links (from the mobile Share button) need a server-side redirect-follow, which
// the prototype couldn't do (sandboxed) — this calls our own /api/resolve-maps-link route.
export async function resolveMapsLink(url: string): Promise<LatLng | null> {
  const direct = parseLatLngFromMapsUrl(url);
  if (direct) return direct;
  if (!isShortMapsLink(url)) return null;
  try {
    const res = await fetch("/api/resolve-maps-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.lat != null && data.lng != null ? { lat: data.lat, lng: data.lng } : null;
  } catch {
    return null;
  }
}
