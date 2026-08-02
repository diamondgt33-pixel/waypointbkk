-- WaypointBKK — Supabase schema
-- Run this once in the SQL Editor for EACH project (dev, then prod).
-- Idempotent: safe to paste and run again on a project that already has some or all of
-- this applied (e.g. after a partial run failed partway through) — every statement is
-- either "if not exists" or "drop ... if exists" + recreate, so re-running never errors
-- and never destroys existing data (tables are never dropped, only created-if-missing).

-- ============================================================================
-- Enums (no native "create type if not exists" in Postgres — emulate it)
-- ============================================================================
do $$ begin
  create type booking_status as enum ('new','contacted','confirmed','completed','cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type booking_source as enum ('website','phone','line','facebook','whatsapp','walkin','other');
exception when duplicate_object then null; end $$;

do $$ begin
  create type chat_role as enum ('customer','staff');
exception when duplicate_object then null; end $$;

do $$ begin
  create type chat_status as enum ('open','closed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type avail_status as enum ('limited','full','blocked');
exception when duplicate_object then null; end $$;

do $$ begin
  create type tour_category as enum ('nature','culture','beach','food','family','couple');
exception when duplicate_object then null; end $$;

-- ============================================================================
-- Helper: is_staff() — true only for a real (non-anonymous) authenticated user.
-- Public signup is disabled project-wide; the only way to get a non-anonymous
-- authenticated session is a staff account created manually via the Supabase
-- dashboard (Authentication → Users → Add user). Anonymous sessions (used by
-- the public chat widget) are authenticated but is_anonymous=true, so they
-- never satisfy this check.
-- ============================================================================
create or replace function is_staff() returns boolean
language sql stable
as $$
  select auth.role() = 'authenticated'
    and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false;
$$;

-- ============================================================================
-- Catalog tables
-- ============================================================================
create table if not exists tours (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  km numeric not null default 100,
  image_url text not null default '',
  color text not null default 'linear-gradient(135deg,#3f5a48,#1c2a20)',
  categories tour_category[] not null default '{nature}',
  rating numeric not null default 4.8,
  review_count int not null default 0,
  price_thb int not null default 5000,
  duration_en text not null default '1 Day Trip',
  duration_th text not null default '',
  name_en text not null default 'Tour',
  name_th text not null default 'ทัวร์',
  tag_en text not null default '',
  tag_th text not null default '',
  desc_en text not null default '',
  desc_th text not null default '',
  max_adults int not null default 4,
  max_with_child int not null default 5,
  includes_toll boolean not null default false,
  includes_staff_entrance boolean not null default false,
  customize_fee int not null default 1000,
  includes_en text[] not null default '{}',
  includes_th text[] not null default '{}',
  excludes_en text[] not null default '{}',
  excludes_th text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists tour_photos (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references tours(id) on delete cascade,
  url text not null,
  sort_order int not null default 0
);
create index if not exists tour_photos_tour_id_idx on tour_photos(tour_id);

create table if not exists tour_stops (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references tours(id) on delete cascade,
  sort_order int not null default 0,
  time text not null default '',
  name_en text not null default '',
  name_th text not null default '',
  desc_en text not null default '',
  desc_th text not null default '',
  image_url text not null default ''
);
create index if not exists tour_stops_tour_id_idx on tour_stops(tour_id);

create table if not exists hero_slides (
  id uuid primary key default gen_random_uuid(),
  image_url text not null default '',
  color text not null default 'linear-gradient(135deg,#3f5a48,#1c2a20)',
  caption_en text not null default '',
  caption_th text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists packages (
  id uuid primary key default gen_random_uuid(),
  price_thb int not null default 0,
  unit_en text not null default '',
  unit_th text not null default '',
  featured boolean not null default false,
  name_en text not null default '',
  name_th text not null default '',
  desc_en text not null default '',
  desc_th text not null default '',
  features_en text[] not null default '{}',
  features_th text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null default '',
  country text not null default '',
  rating int not null default 5 check (rating between 1 and 5),
  text_en text not null default '',
  text_th text not null default '',
  photos text[] not null default '{}',
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists vehicles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  label_en text not null default '',
  label_th text not null default '',
  day_rate int not null default 3500,
  km_per_liter numeric not null default 10,
  max_adults int not null default 4,
  max_with_child int not null default 5,
  vehicle_photo_url text not null default '',
  vehicle_color text not null default 'linear-gradient(135deg,#3a5a6e,#141f26)'
);

create table if not exists settings (
  id boolean primary key default true check (id),
  fuel_price_per_liter numeric not null default 34,
  extra_km_per_day numeric not null default 60,
  photographer_day_rate int not null default 2000
);

create table if not exists content_overrides (
  path text primary key,
  en text,
  th text
);

create table if not exists section_visibility (
  section_id text primary key,
  visible boolean not null default true
);

create table if not exists availability (
  day date primary key,
  status avail_status not null
);

-- ============================================================================
-- Bookings / chats / newsletter
-- ============================================================================
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text not null,
  date date not null,
  people int not null default 2,
  notes text not null default '',
  tour_id uuid references tours(id) on delete set null,
  pkg_label text not null default '',
  status booking_status not null default 'new',
  lang text not null default 'en',
  source booking_source not null default 'website',
  created_at timestamptz not null default now(),
  total_price int not null default 0,
  deposit_paid int not null default 0,
  closed boolean not null default false,
  cost_electricity int not null default 0,
  cost_entrance int not null default 0,
  cost_water_snacks int not null default 0,
  cost_other int not null default 0
);
create index if not exists bookings_date_idx on bookings(date);
create index if not exists bookings_tour_id_idx on bookings(tour_id);

create table if not exists chats (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null default 'Guest',
  status chat_status not null default 'open',
  lang text not null default 'en',
  created_at timestamptz not null default now()
);
create index if not exists chats_owner_id_idx on chats(owner_id);

create table if not exists chat_messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references chats(id) on delete cascade,
  from_role chat_role not null,
  text text not null,
  created_at timestamptz not null default now()
);
create index if not exists chat_messages_chat_id_idx on chat_messages(chat_id);

create table if not exists newsletter_signups (
  email text primary key,
  lang text not null default 'en',
  created_at timestamptz not null default now()
);

-- ============================================================================
-- Row Level Security
-- ============================================================================
alter table tours enable row level security;
alter table tour_photos enable row level security;
alter table tour_stops enable row level security;
alter table hero_slides enable row level security;
alter table packages enable row level security;
alter table reviews enable row level security;
alter table vehicles enable row level security;
alter table settings enable row level security;
alter table content_overrides enable row level security;
alter table section_visibility enable row level security;
alter table availability enable row level security;
alter table bookings enable row level security;
alter table chats enable row level security;
alter table chat_messages enable row level security;
alter table newsletter_signups enable row level security;

-- Catalog data: public read, staff write.
drop policy if exists "public_read" on tours;
create policy "public_read" on tours for select using (true);
drop policy if exists "staff_write" on tours;
create policy "staff_write" on tours for all to authenticated using (is_staff()) with check (is_staff());

drop policy if exists "public_read" on tour_photos;
create policy "public_read" on tour_photos for select using (true);
drop policy if exists "staff_write" on tour_photos;
create policy "staff_write" on tour_photos for all to authenticated using (is_staff()) with check (is_staff());

drop policy if exists "public_read" on tour_stops;
create policy "public_read" on tour_stops for select using (true);
drop policy if exists "staff_write" on tour_stops;
create policy "staff_write" on tour_stops for all to authenticated using (is_staff()) with check (is_staff());

drop policy if exists "public_read" on hero_slides;
create policy "public_read" on hero_slides for select using (true);
drop policy if exists "staff_write" on hero_slides;
create policy "staff_write" on hero_slides for all to authenticated using (is_staff()) with check (is_staff());

drop policy if exists "public_read" on packages;
create policy "public_read" on packages for select using (true);
drop policy if exists "staff_write" on packages;
create policy "staff_write" on packages for all to authenticated using (is_staff()) with check (is_staff());

drop policy if exists "public_read" on vehicles;
create policy "public_read" on vehicles for select using (true);
drop policy if exists "staff_write" on vehicles;
create policy "staff_write" on vehicles for all to authenticated using (is_staff()) with check (is_staff());

drop policy if exists "public_read" on settings;
create policy "public_read" on settings for select using (true);
drop policy if exists "staff_write" on settings;
create policy "staff_write" on settings for all to authenticated using (is_staff()) with check (is_staff());

drop policy if exists "public_read" on content_overrides;
create policy "public_read" on content_overrides for select using (true);
drop policy if exists "staff_write" on content_overrides;
create policy "staff_write" on content_overrides for all to authenticated using (is_staff()) with check (is_staff());

drop policy if exists "public_read" on section_visibility;
create policy "public_read" on section_visibility for select using (true);
drop policy if exists "staff_write" on section_visibility;
create policy "staff_write" on section_visibility for all to authenticated using (is_staff()) with check (is_staff());

drop policy if exists "public_read" on availability;
create policy "public_read" on availability for select using (true);
drop policy if exists "staff_write" on availability;
create policy "staff_write" on availability for all to authenticated using (is_staff()) with check (is_staff());

-- Reviews: public sees only approved; anyone can submit (forced unapproved unless staff);
-- staff sees/edits all. Insert is granted to both `anon` and `authenticated` because a
-- customer who already opened the chat widget (anonymous auth session) is `authenticated`
-- by the time they submit a review — is_staff() gates the approved=true bypass either way.
drop policy if exists "public_read_approved" on reviews;
create policy "public_read_approved" on reviews for select using (approved = true or is_staff());
drop policy if exists "submit_review" on reviews;
create policy "submit_review" on reviews for insert to anon, authenticated
  with check (approved = false or is_staff());
drop policy if exists "staff_write_reviews" on reviews;
create policy "staff_write_reviews" on reviews for update to authenticated using (is_staff()) with check (is_staff());
drop policy if exists "staff_delete_reviews" on reviews;
create policy "staff_delete_reviews" on reviews for delete to authenticated using (is_staff());

-- Bookings: no public read (voucher uses the row returned from the insert itself,
-- not a re-fetch). Public can create a website-sourced booking (from `anon` or an
-- anonymous-auth `authenticated` session, same reasoning as reviews above); staff can
-- do anything.
drop policy if exists "public_insert_booking" on bookings;
create policy "public_insert_booking" on bookings for insert to anon, authenticated
  with check (is_staff() or (source = 'website' and status = 'new' and closed = false));
drop policy if exists "staff_all_bookings" on bookings;
create policy "staff_all_bookings" on bookings for all to authenticated
  using (is_staff()) with check (is_staff());

-- Newsletter: public can sign up, no public read.
drop policy if exists "public_signup" on newsletter_signups;
create policy "public_signup" on newsletter_signups for insert to anon, authenticated with check (true);
drop policy if exists "staff_read_newsletter" on newsletter_signups;
create policy "staff_read_newsletter" on newsletter_signups for select to authenticated using (is_staff());
drop policy if exists "staff_delete_newsletter" on newsletter_signups;
create policy "staff_delete_newsletter" on newsletter_signups for delete to authenticated using (is_staff());

-- Chats / chat_messages: scoped to the anonymous session that created them
-- (public chat widget calls supabase.auth.signInAnonymously() on first open),
-- plus full access for staff.
drop policy if exists "own_or_staff_select_chats" on chats;
create policy "own_or_staff_select_chats" on chats for select to authenticated
  using (is_staff() or owner_id = auth.uid());
drop policy if exists "own_or_staff_insert_chats" on chats;
create policy "own_or_staff_insert_chats" on chats for insert to authenticated
  with check (is_staff() or owner_id = auth.uid());
drop policy if exists "staff_update_chats" on chats;
create policy "staff_update_chats" on chats for update to authenticated
  using (is_staff()) with check (is_staff());

drop policy if exists "own_or_staff_select_messages" on chat_messages;
create policy "own_or_staff_select_messages" on chat_messages for select to authenticated
  using (
    is_staff()
    or exists (select 1 from chats c where c.id = chat_messages.chat_id and c.owner_id = auth.uid())
  );
drop policy if exists "own_or_staff_insert_messages" on chat_messages;
create policy "own_or_staff_insert_messages" on chat_messages for insert to authenticated
  with check (
    (is_staff() and from_role = 'staff')
    or (
      not is_staff() and from_role = 'customer'
      and exists (select 1 from chats c where c.id = chat_messages.chat_id and c.owner_id = auth.uid())
    )
  );

-- ============================================================================
-- Storage bucket
-- ============================================================================
insert into storage.buckets (id, name, public) values ('images', 'images', true)
  on conflict (id) do nothing;

drop policy if exists "public_read_images" on storage.objects;
create policy "public_read_images" on storage.objects for select
  using (bucket_id = 'images');

drop policy if exists "staff_write_images" on storage.objects;
create policy "staff_write_images" on storage.objects for insert to authenticated
  with check (bucket_id = 'images' and (is_staff() or (storage.foldername(name))[1] = 'reviews'));

drop policy if exists "staff_update_images" on storage.objects;
create policy "staff_update_images" on storage.objects for update to authenticated
  using (bucket_id = 'images' and is_staff()) with check (bucket_id = 'images' and is_staff());

drop policy if exists "staff_delete_images" on storage.objects;
create policy "staff_delete_images" on storage.objects for delete to authenticated
  using (bucket_id = 'images' and is_staff());

drop policy if exists "anon_upload_review_photos" on storage.objects;
create policy "anon_upload_review_photos" on storage.objects for insert to anon
  with check (bucket_id = 'images' and (storage.foldername(name))[1] = 'reviews');
