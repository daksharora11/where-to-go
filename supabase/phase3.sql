-- Polls, updates and rare deals. Run once in the Supabase SQL editor, after schema.sql.
create table public.polls (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  question text not null check (char_length(btrim(question)) between 8 and 100),
  options text[] not null check (cardinality(options) between 2 and 4 and array_position(options, null) is null and char_length(array_to_string(options, '')) <= 120),
  created_at timestamptz not null default now()
);
create table public.poll_votes (
  poll_id bigint not null references public.polls on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  choice int not null check (choice between 1 and 4),
  primary key (poll_id, user_id)
);
create table public.updates (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  place text not null check (place ~ '^(shop|party):[a-z0-9-]{1,60}$'),
  body text not null check (char_length(btrim(body)) between 4 and 140),
  created_at timestamptz not null default now()
);
create table public.deals (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  store text not null check (char_length(btrim(store)) between 2 and 40),
  mall text not null check (mall ~ '^[a-z0-9-]{1,40}$'),
  percent int not null check (percent between 5 and 90),
  what text not null check (char_length(btrim(what)) between 4 and 80),
  created_at timestamptz not null default now()
);
create table public.deal_votes (
  deal_id bigint not null references public.deals on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  still_there boolean not null,
  primary key (deal_id, user_id)
);
create table public.content_reports (
  kind text not null check (kind in ('poll','update','deal')),
  ref bigint not null,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  primary key (kind, ref, user_id)
);

-- No links in public text, and daily posting limits.
create function public.no_links(t text) returns boolean language sql immutable as $$ select t !~* '(https?:|www\.|\.(com|ca|net|org|io|ly)\M)' $$;
alter table public.polls add check (public.no_links(question || ' ' || array_to_string(options, ' ')));
alter table public.updates add check (public.no_links(body));
alter table public.deals add check (public.no_links(store || ' ' || what));

create function public.daily_limit() returns trigger language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  execute format('select count(*) from public.%I where user_id = $1 and created_at > now() - interval ''1 day''', tg_table_name) into n using new.user_id;
  if n >= tg_argv[0]::int then raise exception 'daily limit reached'; end if;
  return new;
end $$;
revoke all on function public.daily_limit() from public, anon, authenticated;
create trigger polls_limit before insert on public.polls for each row execute function public.daily_limit('3');
create trigger updates_limit before insert on public.updates for each row execute function public.daily_limit('10');
create trigger deals_limit before insert on public.deals for each row execute function public.daily_limit('5');

do $$
declare t text;
begin
  foreach t in array array['polls','poll_votes','updates','deals','deal_votes','content_reports'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('create policy "add own" on public.%I for insert with check (user_id = auth.uid())', t);
    execute format('create policy "read own" on public.%I for select using (user_id = auth.uid() or public.is_admin())', t);
    execute format('create policy "admin removes" on public.%I for delete using (public.is_admin())', t);
    execute format('grant select, delete on public.%I to authenticated', t);
  end loop;
end $$;
-- Only these columns can be set by users. Ids, owners and times are filled in by the database.
grant insert (question, options) on public.polls to authenticated;
grant insert (poll_id, choice) on public.poll_votes to authenticated;
grant insert (place, body) on public.updates to authenticated;
grant insert (store, mall, percent, what) on public.deals to authenticated;
grant insert (deal_id, still_there) on public.deal_votes to authenticated;
grant insert (kind, ref) on public.content_reports to authenticated;
-- A deal vote can be changed (a deal that was there earlier may be gone now).
create policy "change own" on public.deal_votes for update using (user_id = auth.uid()) with check (user_id = auth.uid());
grant update (deal_id, still_there) on public.deal_votes to authenticated; -- needed for "upsert"; rows stay your own

-- Public views: no user ids, and anything reported by 3 people is hidden.
create function public.hidden(k text, i bigint) returns boolean language sql stable security definer set search_path = '' as
  $$ select count(*) >= 3 from public.content_reports where kind = k and ref = i $$;

create view public.live_polls as
select p.id, p.question, p.options, p.created_at,
  array(select count(v.user_id)::int from generate_series(1, cardinality(p.options)) n
    left join public.poll_votes v on v.poll_id = p.id and v.choice = n group by n order by n) as counts
from public.polls p where p.created_at > now() - interval '12 hours' and not public.hidden('poll', p.id);

create view public.live_updates as
select u.id, u.place, u.body, u.created_at from public.updates u
where u.created_at > now() - interval '6 hours' and not public.hidden('update', u.id);

-- Confirmations from the person who posted do not count.
create view public.live_deals as
select d.id, d.store, d.mall, d.percent, d.what, d.created_at,
  count(v.user_id) filter (where v.still_there and v.user_id <> d.user_id)::int as yes,
  count(v.user_id) filter (where not v.still_there)::int as gone
from public.deals d left join public.deal_votes v on v.deal_id = d.id
where d.created_at > now() - interval '72 hours' and not public.hidden('deal', d.id)
group by d.id;

revoke all on public.live_polls, public.live_updates, public.live_deals from anon, authenticated;
grant select on public.live_polls, public.live_updates, public.live_deals to anon, authenticated;
