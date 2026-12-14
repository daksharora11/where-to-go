-- Live tracker (and optional AI limit). Run once in the Supabase SQL editor, after schema.sql.
alter table public.listings add column if not exists lineup text check (char_length(lineup) <= 300);

create table public.live_reports (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  target text not null check (target ~ '^(shop|party):[a-z0-9-]{1,60}$'),
  created_at timestamptz not null default now(),
  slot bigint not null default floor(extract(epoch from now()) / 900), -- one report per place per 15 minutes
  crowd int not null check (crowd between 1 and 5),
  vibe int check (vibe between 1 and 5),
  line_min int check (line_min between 0 and 120),
  parking int check (parking between 1 and 5),
  deals int check (deals between 1 and 5),
  stock int check (stock between 1 and 5),
  dj int check (dj between 1 and 5),
  value_score int check (value_score between 1 and 5),
  sale text check (sale in ('Clearance','Storewide % off','Buy one get one','Doorbusters','No real sale')),
  music text check (music in ('Hip hop','Afrobeats','Punjabi','Top 40','House','Latin')),
  age_band text check (age_band in ('19 to 22','23 to 27','28 and up')),
  mix text check (mix in ('More women','Even','More men')),
  unique (user_id, target, slot)
);
create index on public.live_reports (created_at);
alter table public.live_reports enable row level security;
create policy "add own report" on public.live_reports for insert with check (user_id = auth.uid());
create policy "read own reports" on public.live_reports for select using (user_id = auth.uid() or public.is_admin());
create policy "admin removes reports" on public.live_reports for delete using (public.is_admin());
revoke all on public.live_reports from anon, authenticated;
grant select, delete on public.live_reports to authenticated;
-- Users cannot set the time or their id: those columns are not insertable.
grant insert (target, crowd, vibe, line_min, parking, deals, stock, dj, value_score, sale, music, age_band, mix) on public.live_reports to authenticated;

-- Public totals for the last hour only. Each person counts once (their newest report).
create view public.live_now as
with r as (
  select distinct on (user_id, target) * from public.live_reports
  where created_at > now() - interval '1 hour' order by user_id, target, created_at desc
)
select target, count(*)::int as reports, max(created_at) as latest,
  round(avg(crowd), 1) as crowd, round(avg(vibe), 1) as vibe, round(avg(line_min)) as line,
  round(avg(parking), 1) as parking, round(avg(deals), 1) as deals, round(avg(stock), 1) as stock,
  round(avg(dj), 1) as dj, round(avg(value_score), 1) as value,
  mode() within group (order by sale) as sale, mode() within group (order by music) as music,
  mode() within group (order by age_band) as age,
  case when count(mix) >= 10 then mode() within group (order by mix) end as mix
from r group by target;
revoke all on public.live_now from anon, authenticated;
grant select on public.live_now to anon, authenticated;

-- Daily limit for the optional AI planner.
create table public.ai_usage (user_id uuid not null references auth.users on delete cascade, day date not null default current_date, used int not null default 0, primary key (user_id, day));
alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon, authenticated;
create function public.use_ai() returns boolean language plpgsql security definer set search_path = '' as $$
declare n int; total int;
begin
  if auth.uid() is null then return false; end if;
  select coalesce(sum(used), 0) into total from public.ai_usage where day = current_date;
  if total >= 200 then return false; end if; -- whole-app daily cap, protects your AI bill
  insert into public.ai_usage as a (user_id, used) values (auth.uid(), 1)
    on conflict (user_id, day) do update set used = a.used + 1 returning used into n;
  return n <= 10;
end $$;
revoke all on function public.use_ai() from public, anon;
grant execute on function public.use_ai() to authenticated;
