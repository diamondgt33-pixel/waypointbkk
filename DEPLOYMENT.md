# Deployment guide

This covers: setting up both Supabase projects, running the site locally, and wiring
up Vercel so `main` deploys to production and `dev` deploys to a preview environment
pointed at the dev database.

## 1. Supabase — run the schema on BOTH projects

You have two Supabase projects (Singapore region):

| Environment | Project URL |
|---|---|
| Dev | `https://pksoqxzieirzgyknxpex.supabase.co` |
| Prod | `https://qgmoyqobwcuvekljavez.supabase.co` |

For **each** project, in order:

1. Open the project in the [Supabase dashboard](https://supabase.com/dashboard) → **SQL Editor** → New query.
2. Paste the entire contents of `supabase/schema.sql`, run it. This creates all tables,
   the `is_staff()` helper, Row Level Security policies, and the `images` storage bucket.
3. New query again, paste the entire contents of `supabase/seed.sql`, run it. This seeds
   the same 7 default tours, hero slides, packages, reviews, settings, and vehicle that
   ship in the prototype.
4. Go to **Authentication → Users → Add user** and create yourself a staff login (email
   + password, "Auto Confirm User" checked). This is the only way into `/admin` — there's
   no public signup, and any *non-anonymous* authenticated user is treated as staff (see
   `is_staff()` in `supabase/schema.sql`). Repeat this once per project — a dev-project
   login won't work against prod and vice versa, since they're separate user pools.

**Do dev first**, confirm the app works end-to-end against it (see §2), *then* repeat
steps 1–4 on the prod project before pointing the `main` branch at it in Vercel.

## 2. Run locally

```
npm install
npm run dev
```

`.env.local` (already in the repo, gitignored) points at the **dev** Supabase project by
default. Open http://localhost:3000, and http://localhost:3000/admin to sign in with the
staff account you created in step 1.4 above.

To point your local dev server at prod instead (rare — e.g. to fix something live),
temporarily edit `.env.local` to prod's URL/key from `.env.example`'s format, or better,
duplicate it as `.env.local.prod` and swap manually; never commit real keys.

## 3. GitHub

```
git remote add origin https://github.com/<owner>/<repo>.git
git branch -M main
git push -u origin main
git checkout -b dev
git push -u origin dev
```

(Skip this until you've told Claude the repo — nothing has been pushed anywhere yet.)

## 4. Vercel

1. [vercel.com/new](https://vercel.com/new) → import the GitHub repo. Vercel auto-detects
   Next.js; no build settings need changing.
2. Before the first deploy finishes (or right after), go to **Project Settings →
   Environment Variables** and add, for **both** `NEXT_PUBLIC_SUPABASE_URL` and
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`:
   - **Production** environment → the **prod** project's URL/key. This applies only to
     the `main` branch.
   - **Preview** environment, scoped to the `dev` branch specifically — when adding the
     variable, choose "Preview" and use the branch-list option to restrict it to `dev`
     only (Vercel supports limiting a Preview-scoped variable to named branches). Use the
     **dev** project's URL/key here. This way, if someone opens a PR from some other
     branch, it won't accidentally get real prod or dev credentials — only `dev`-branch
     previews do.
3. Set the **Production Branch** to `main` in **Project Settings → Git** (this is
   Vercel's default, just confirm it).
4. Push to `main` → deploys to your production domain. Push to `dev` → deploys to a
   `*-git-dev-*.vercel.app` preview URL, using the dev database.
5. **Domain**: **Project Settings → Domains** → add your purchased domain, then add the
   DNS records Vercel shows you at your domain registrar. Propagation is usually
   under an hour.

## 5. Day-to-day workflow

- Branch off `dev`, or commit straight to `dev`, for anything you're testing.
- Preview URL (auto-updates on every push to `dev`) uses the dev database — safe to
  create fake bookings, tours, etc. there.
- When happy, merge `dev` → `main`. Vercel deploys to production automatically.
- Remember: schema changes (new columns, tables) need to be run manually via the SQL
  Editor on **both** Supabase projects — there's no migration runner wired up. Keep
  `supabase/schema.sql` as the source of truth and hand-apply diffs to each project when
  you change it.

## 6. Known limitations carried over from the prototype (by design, see plan)

- No payments — bookings are "request only," staff confirms price/deposit manually in
  the admin Bookings tab.
- No automatic email — the customer/staff "print voucher" buttons open the browser
  print dialog (save-as-PDF works fine); there's no transactional email service wired
  up.
- The AI concierge chat (`app/api/chat/route.ts`) is a stub — it returns a canned
  message. To make it real, get an Anthropic API key, add `ANTHROPIC_API_KEY` to
  Vercel's env vars (and `.env.local`), and swap the stub's `NextResponse.json({reply})`
  for a real `@anthropic-ai/sdk` call using the tour data already being passed in.

## 7. Free-tier note

Supabase free projects pause after 7 days of no activity (data isn't lost — just click
"Resume" in the dashboard). This mainly affects the dev project if it sits idle.
