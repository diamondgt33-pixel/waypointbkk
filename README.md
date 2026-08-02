# WaypointBKK

Private SUV day-trip booking site for Bangkok — Next.js (App Router) + Supabase
(Postgres, Auth, Storage, Realtime), deployed on Vercel.

This is a rebuild of an earlier single-file HTML prototype (kept for reference in
`legacy/`) into a real, deployed app with a real database, real staff authentication,
and separate dev/prod environments. See `legacy/WaypointBKK-Handoff.md` for the original
feature spec this was built from.

## Stack

- Next.js 16 (App Router, TypeScript, Turbopack) + Tailwind CSS v4
- Supabase: Postgres + Row Level Security, Auth (staff login), Storage (images),
  Realtime (chat)
- Vercel for hosting, branch-based envs (`main` → prod, `dev` → dev)

## Getting started

```bash
npm install
npm run dev
```

Requires `supabase/schema.sql` and `supabase/seed.sql` to have been run against a
Supabase project, and `.env.local` pointed at it — see **[DEPLOYMENT.md](./DEPLOYMENT.md)**
for the full setup (Supabase, environment variables, Vercel, going live). A `.env.local`
already in this repo (gitignored) points at the dev project.

Public site: [http://localhost:3000](http://localhost:3000)
Staff admin: [http://localhost:3000/admin](http://localhost:3000/admin) (create a staff
user first — see DEPLOYMENT.md §1.4)

## Project structure

```
app/(public)/       public site: home, /tours/[slug], /gallery
app/admin/           staff login + dashboard (Bookings, Chats, Tours, Reports, etc.)
app/api/             AI concierge stub, Google Maps short-link resolver
components/public/   public site components
components/shared/   shared components (Logo, MonthCalendar)
lib/                 Supabase clients, i18n, pricing, image upload, typed data access
supabase/            schema.sql + seed.sql — hand these to the Supabase SQL Editor
legacy/               the original prototype (index.html) and handoff doc, for reference
```

## Known gaps (by design — see DEPLOYMENT.md §6)

No payments, no automatic email delivery, and the AI concierge chat is a stub pending an
Anthropic API key. Everything else from the prototype (booking, live availability
calendar, bilingual content, admin CRUD across all 11 tabs, live chat) is implemented
against the real database.
