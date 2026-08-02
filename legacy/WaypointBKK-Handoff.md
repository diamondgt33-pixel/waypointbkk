# WaypointBKK — Technical Handoff Doc (Updated)

This document describes the working prototype (`index.html`) so a developer or Claude Code can rebuild it as a real, deployed site connected to a real domain and database. The prototype is a single self-contained HTML file — everything below reflects what's actually implemented there, not aspirational features.

---

## 1. What this prototype is (and isn't)

**Is:** A fully-designed, fully-interactive front end + admin panel, running entirely in the browser, with a working (if basic) back-office: bookings, cost tracking, revenue reports, bilingual content management, and section-level visibility control.

**Isn't:** A production backend. The data lives in Claude's built-in artifact storage (`window.storage`), which only exists inside Claude.ai — it cannot run on a real server as-is. There's no real database, no real authentication, no payment processing, no email sending.

**Target stack for the real build:** Next.js + Supabase (Postgres + Auth + Storage) + Vercel, with separate Dev and Production Supabase projects (both in the Singapore region).

---

## 2. Feature list (what's built)

### Public site
- **Language**: English / Thai toggle, fully bilingual across every public-facing field (tour names, descriptions, includes/excludes, itinerary stops, package names/units/descriptions, UI chrome)
- **Hero banner**: image carousel, independently managed from tour photos, can be hidden via admin
- **Live availability calendar**: color-coded (open/limited/full/closed), collapsible, tapping a date opens the booking form pre-filled
- **Tour grid**: filterable by category, sortable, each tour has a detail popup with photo gallery, full itinerary (time/place/photo/description), seating capacity, toll/entrance-fee disclosure, included/excluded items, "Customize Your Day" add-on
- **Trip Builder / Custom Trip**: pick a real tour destination (auto price estimate) OR select "Other" to build a fully custom route:
  - Paste Google Maps links for the hotel and each stop (full links with embedded coordinates are parsed client-side for an instant price estimate; short links from the mobile Share button are accepted too but flagged for staff to confirm the price manually, since resolving short links requires a server-side redirect follow that this sandboxed environment can't do)
  - Distance-based pricing: ฿10/km + 10% buffer, computed via haversine distance × a 1.3 road-distance factor
- **Booking form**: name, phone, **email (required)**, tour selection (dropdown, pre-filled if opened from a specific tour), date, travelers, notes — saves with `source:'website'`
- **Self-service booking PDF**: right after booking, the customer can download/print a voucher (browser print-to-PDF) in whichever language they were using — includes trip details, itinerary, travel rules, and payment summary (or a "pending confirmation" note if price isn't set yet)
- **Customer review submission**: star rating, text, optional photos — goes into a moderation queue (`approved:false`) and does not appear publicly until staff approves it in the admin
- **Full photo gallery page**: collects every real uploaded photo site-wide (tour covers, tour galleries, itinerary stop photos, approved review photos) into a dedicated full-screen gallery with a lightbox (click to enlarge, prev/next nav)
- **"Our Premium SUV" promo box**: shows the real vehicle photo (admin-uploaded) and live capacity/price pulled from Settings; clicking the photo opens a lightbox, "View Tours" is a separate CTA
- **AI concierge chat**: calls the Anthropic API directly (real LLM responses) — this call pattern won't transfer to a real backend as-is; move it server-side to protect API keys
- **"Talk to a human" chat tab**: messages land in the admin Chats inbox, staff replies visible to customer (manual refresh, no websockets)
- **Newsletter signup**, **wishlist** (session-only), **floating contact buttons** (WhatsApp/LINE/Messenger — real links, SVG icons)
- Site brand: warm sunset palette (see Section 4), real uploaded logo image, Fraunces (display) + Inter (body) typography

### Staff admin panel (client-side password gate — demo123 — **not secure**, must be replaced with real auth)
Tabs: **Dashboard | Bookings | Chats | Hero Banner | Tours | Packages | Reviews | Calendar | Reports | Sections | Wording | Settings**

- **Dashboard**: booking/chat/tour counts, recent bookings table
- **Bookings**: full table with inline-editable Total Price and Deposit Paid, status dropdown, Source column (website/phone/LINE/Facebook/WhatsApp/walk-in/other), **"+ Add Booking"** modal for staff to log bookings that came from other channels, **"🖨 Print"** button generating a booking voucher PDF in admin's language, **"Close Trip"** modal to record actual costs (electricity/charging, entrance fees, water & snacks, other) once a trip is done — feeds the Reports tab
- **Chats**: reply to customer conversations
- **Hero Banner / Tours / Packages / Reviews**: full CRUD, all text fields fully bilingual (EN/TH) including descriptions, includes/excludes lists, itinerary stop descriptions, package units — this was a real gap found and fixed partway through the build; double-check any new fields added later are bilingual too
- **Calendar**: click a day to cycle Open → Limited → Full → Closed, syncs to public calendar
- **Reports**: revenue & cost dashboard with period filters (Today/This Week/This Month/This Year/All Time). Revenue = sum of `totalPrice` for bookings by travel date in range. Cost = sum of per-trip costs for *closed* bookings only. Shows Net Profit and a breakdown table of closed trips in the period
- **Sections**: toggle switches to show/hide 9 major homepage sections (Hero, Availability Calendar, Tours, Why Us, Promo boxes, Reviews, Trust badges, Custom Trip Builder, Newsletter bar) without deleting content — footer is intentionally not toggleable since it holds the staff login link
- **Wording**: a generic content-management screen that auto-lists *every* static UI string on the site (pulled from the i18n dictionary structure) with EN/TH inputs side by side, searchable — new i18n keys added to the code automatically appear here without extra admin UI work
- **Settings**: fuel price, extra local km/day, photographer rate, vehicle info (label, day rate, fuel efficiency, max adults, max with 1 child, **vehicle photo upload**), newsletter export, image size cheat sheet, "Reset Tours to Latest Defaults" danger-zone action
- **Admin panel itself is bilingual** (EN/ไทย toggle in the sidebar) — separate from the public site's language, covers every admin label, table header, form field, and button across all tabs

### Image uploads
Client-side: `FileReader` → `<canvas>` resize (max 900px) → JPEG compress → stored as base64. A real backend should upload to object storage (S3/R2/Supabase Storage) and store just the URL instead.

---

## 3. Data model (maps to DB tables)

| Storage key (prototype) | Suggested table | Notes |
|---|---|---|
| `site:gallery` | `tours` | array of tour objects, see below |
| `site:hero` | `hero_slides` | `{id, image, color, caption:{en,th}}` |
| `site:availability` | `availability` | `"YYYY-MM-DD" → status` |
| `site:packages` | `packages` | now fully bilingual: `name`, `unit`, `desc` all `{en,th}` |
| `site:reviews` | `reviews` | `{id, name, country, rating, text:{en,th}, photos:[], approved}` — customer-submitted reviews default `approved:false` |
| `site:settings` | `settings` | fuel/photographer rates + `cars.suv` (label, dayRate, kmPerLiter, maxAdults, maxWithChild, **vehiclePhoto**, **vehicleColor**) |
| `site:content` | `content_overrides` | admin-edited overrides for every static UI string, keyed by dot-path (e.g. `hero.eyebrow`), separate `en`/`th` objects |
| `site:sections` | `section_visibility` | `{sectionId: boolean}`, missing/true = visible |
| `bookings:all` | `bookings` | see extended shape below |
| `chats:all` | `chats` | `{id, name, status, messages:[{from, text, time}]}` |
| `newsletter:emails` | `newsletter_signups` | `{email, lang, date}` |

**Booking object shape (current, extended from earlier versions):**
```json
{
  "id": "b_...", "name": "", "phone": "", "email": "",
  "date": "YYYY-MM-DD", "people": "2", "notes": "",
  "pkg": "tour name or custom route notes string",
  "status": "new|contacted|confirmed|completed|cancelled",
  "lang": "en|th", "source": "website|phone|line|facebook|whatsapp|walkin|other",
  "created": "ISO timestamp",
  "totalPrice": 0, "depositPaid": 0,
  "closed": false,
  "costs": {"electricity": 0, "entrance": 0, "waterSnacks": 0, "other": 0}
}
```

**Tour object** — every text field is now `{en, th}` (zh keys still present in code but unreachable, language selector only offers EN/TH):
```json
{
  "id": "g1", "km": "100", "image": "", "color": "gradient fallback",
  "categories": ["culture"], "rating": 4.9, "reviewCount": 128, "priceTHB": 4990,
  "duration": {"en": "...", "th": "..."}, "name": {"en": "...", "th": "..."},
  "tag": {"en": "...", "th": "..."}, "desc": {"en": "...", "th": "..."},
  "maxAdults": 4, "maxWithChild": 5,
  "includesToll": true, "includesStaffEntrance": false, "customizeFee": 1000,
  "includes": {"en": ["..."], "th": ["..."]}, "excludes": {"en": ["..."], "th": ["..."]},
  "photos": ["dataURL or CDN URL"],
  "stops": [{"id": "s1", "image": "", "time": "09:20", "name": {"en": "...", "th": "..."}, "desc": {"en": "...", "th": "..."}}]
}
```

---

## 4. Design tokens (updated brand)

- **Fonts**: `Fraunces` (headings/logo, serif) + `Inter` (body/UI), Noto Sans Thai as fallback for Thai
- **Colors** (warm sunset palette):
  - `--bg:#FFF3E3` (page background, warm cream)
  - `--paper:#FFFFFF` (cards)
  - `--ink / --text:#2B1A12` (near-black warm brown)
  - `--forest:#E4572E` (primary CTA color — burnt orange-red; kept the old variable name `--forest` in code for minimal diff, but it is not green anymore)
  - `--forest-soft:#C23F1D` (hover state)
  - `--gold:#FBB03B` (ratings, highlights)
  - `--sage:#F28C28` (secondary accent)
- **Logo**: real uploaded image (base64-embedded WebP in the prototype), used in nav and footer. Brand wordmark is two-tone: "Waypoint" in ink, "BKK" in the accent orange (`--forest`) — this is generated by a small JS helper that detects a trailing "BKK" substring, not hardcoded markup

---

## 5. Known gaps for production (in priority order)

1. **Real backend + database** — replace `window.storage` calls with Supabase client calls
2. **Real admin authentication** — current password (`demo123`) is shared/client-side and trivially bypassable; use Supabase Auth
3. **Real distance/routing** — the custom-route price estimate uses straight-line (haversine) distance × a fixed 1.3 factor, not actual road distance. A real build should call a real mapping/routing API (Google Directions, Mapbox, etc.) server-side
4. **Image hosting** — move from embedded base64 to real object storage with a CDN
5. **Payments** — Stripe is confirmed available for Thai businesses (supports PromptPay + international cards) and is the recommended integration; bookings are currently "request only," confirmed and quoted manually
6. **Automatic email delivery** — the prototype can only generate a PDF for the *customer's own browser* to save/print; there's no email-sending capability in this sandbox. A real build needs a transactional email service (Resend, SendGrid, etc.) to actually email the booking voucher automatically in the customer's language
7. **Notifications** — no email/SMS/LINE alert fires when a booking or chat message comes in; staff must check the dashboard manually
8. **Booking ↔ Calendar sync** — the calendar doesn't auto-update when a date fills up; staff manages it manually
9. **SEO** — single-page client-rendered file; needs server-rendered pages (Next.js) with per-tour URLs, meta tags, sitemap
10. **Real domain + environment separation** — see Section 6

---

## 6. Deployment path (in progress)

1. **Supabase**: two projects created, both in Singapore region — `waypointbkk-prod` and `waypointbkk-dev`. Get the Project URL + anon key from Project Settings → API for each.
2. **Rebuild as Next.js**, backed by Supabase (Postgres + Auth + Storage), via Claude Code using this document + `index.html` as the spec.
3. **GitHub**: two branches, `main` (production) and `dev` (testing).
4. **Vercel**: connect the GitHub repo. Pushes to `main` deploy to Production (custom domain); pushes to `dev` deploy to a free preview URL. Set different Supabase env vars for Production vs Preview environments in Vercel's dashboard.
5. **Domain**: point the purchased domain at the Vercel Production deployment via DNS (Vercel provides exact records to add).
6. **Workflow going forward**: make changes on `dev` → test on the preview URL → merge to `main` when confirmed working → auto-deploys to production.

All of the above is achievable at $0 running cost at this scale (GitHub free, Vercel free tier, Supabase free tier × 2 projects) — only the domain itself is a paid cost, already covered.

**Note on Supabase free tier**: free projects auto-pause after 7 days with no activity (data is retained, just needs a manual resume click in the dashboard). This mainly affects the `dev` project if it sits untouched for a while — not a concern for `prod` once real traffic is flowing.
