-- Phase 1 database. Paste into the Supabase SQL editor and run once.
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'place' check (kind in ('place','event')),
  name text not null check (char_length(name) between 1 and 80),
  city text not null check (city in ('Brampton','Mississauga','Toronto','Vaughan')),
  address text not null default '',
  type text not null check (type in ('Food','Activity','Night out','Shop')),
  moods text[] not null default '{}',
  good_for text[] not null default '{}',
  price_from numeric check (price_from >= 0),
  price_note text not null default '',
  indoor boolean not null default true,
  adult_only boolean not null default false,
  event_date date,
  occasion text,
  source_url text not null default '' check (source_url = '' or source_url like 'https://%'),
  checked_on date,
  status text not null default 'live' check (status in ('live','hidden')),
  created_at timestamptz not null default now()
);

create table public.admins (user_id uuid primary key references auth.users on delete cascade);

create table public.ratings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  listing_id uuid not null references public.listings on delete cascade,
  visit_date date not null default current_date,
  overall int not null check (overall between 1 and 5),
  value_score int not null check (value_score between 1 and 5),
  service int not null check (service between 1 and 5),
  safety int not null check (safety between 1 and 5),
  crowd int not null check (crowd between 1 and 5),
  comment text not null default '' check (char_length(comment) <= 140),
  unique (user_id, listing_id, visit_date)
);

create table public.flags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  listing_id uuid not null references public.listings on delete cascade,
  reason text not null check (char_length(reason) between 3 and 300),
  created_at timestamptz not null default now()
);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

alter table public.listings enable row level security;
alter table public.admins enable row level security;
alter table public.ratings enable row level security;
alter table public.flags enable row level security;

create policy "read live listings" on public.listings for select using (status = 'live' or public.is_admin());
create policy "admin adds listings" on public.listings for insert with check (public.is_admin());
create policy "admin edits listings" on public.listings for update using (public.is_admin()) with check (public.is_admin());
create policy "admin deletes listings" on public.listings for delete using (public.is_admin());

create policy "see own admin row" on public.admins for select using (user_id = auth.uid());

create policy "read own ratings" on public.ratings for select using (user_id = auth.uid() or public.is_admin());
create policy "add own rating" on public.ratings for insert
  with check (user_id = auth.uid() and visit_date between current_date - 30 and current_date + 1);
create policy "edit own rating" on public.ratings for update using (user_id = auth.uid())
  with check (user_id = auth.uid() and visit_date between current_date - 30 and current_date + 1);
create policy "delete own rating" on public.ratings for delete using (user_id = auth.uid() or public.is_admin());

create policy "add own flag" on public.flags for insert with check (user_id = auth.uid());
create policy "admin reads flags" on public.flags for select using (public.is_admin());
create policy "admin clears flags" on public.flags for delete using (public.is_admin());

-- Public scores: totals only, never who rated. Hidden until 5 different people rate.
-- Newer visits count for more.
create view public.listing_scores as
select listing_id,
  count(distinct user_id)::int as raters,
  count(*)::int as ratings,
  max(visit_date) as latest,
  case when count(distinct user_id) >= 5 then round(sum(overall * w) / sum(w), 1) end as score,
  case when count(distinct user_id) >= 5 then round(sum(value_score * w) / sum(w), 1) end as value_score,
  case when count(distinct user_id) >= 5 then round(sum(service * w) / sum(w), 1) end as service,
  case when count(distinct user_id) >= 5 then round(sum(safety * w) / sum(w), 1) end as safety,
  case when count(distinct user_id) >= 5 then round(sum(crowd * w) / sum(w), 1) end as crowd
from (select *, 1.0 / (1 + greatest(current_date - visit_date, 0) / 90.0) as w from public.ratings) r
group by listing_id;

grant usage on schema public to anon, authenticated;
revoke all on public.listings, public.admins, public.ratings, public.flags, public.listing_scores from anon, authenticated;
grant select on public.listings, public.listing_scores to anon, authenticated;
grant insert, update, delete on public.listings to authenticated;
grant select on public.admins to authenticated;
grant select, insert, update, delete on public.ratings to authenticated;
grant select, insert, delete on public.flags to authenticated;
