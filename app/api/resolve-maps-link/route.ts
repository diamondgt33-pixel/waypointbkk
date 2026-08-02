import { NextResponse } from "next/server";
import { parseLatLngFromMapsUrl } from "@/lib/maps";

// Follows a short Google Maps link (maps.app.goo.gl / goo.gl/maps) server-side to its
// final expanded URL and extracts coordinates — the prototype couldn't do this
// (sandboxed, client-only), so short links always fell back to "we'll confirm
// manually." Full links already resolve client-side and never hit this route.
export async function POST(req: Request) {
  const { url } = await req.json().catch(() => ({ url: "" }));
  if (!url || typeof url !== "string") {
    return NextResponse.json({ error: "missing url" }, { status: 400 });
  }

  try {
    const res = await fetch(url, { method: "GET", redirect: "follow" });
    const finalUrl = res.url || url;
    const coord = parseLatLngFromMapsUrl(finalUrl);
    if (coord) return NextResponse.json(coord);

    // Some redirects land on a page whose final coordinates are only in the HTML body
    // (e.g. embedded in a canonical link or script), not the URL itself.
    const html = await res.text().catch(() => "");
    const bodyCoord = parseLatLngFromMapsUrl(html);
    if (bodyCoord) return NextResponse.json(bodyCoord);

    return NextResponse.json({ lat: null, lng: null });
  } catch {
    return NextResponse.json({ lat: null, lng: null });
  }
}
