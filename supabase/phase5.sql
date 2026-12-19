-- Phase 5: "Post your party". Run once in the Supabase SQL editor, after schema.sql.
-- Signed-in people post a party through one checked function. Nothing else can write to listings.
-- Limits: 3 posts a day, parties only in the next 90 days, no links in text, one fixed list of music types.
-- Three different people flagging a posted party hides it. The poster's id is never public.

alter table public.listings add column if not exists music text;

create table if not exists public.party_posts (
  listing_id uuid primary key references public.listings on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.party_posts enable row level security;   -- no policies: nobody reads it directly
revoke all on public.party_posts from anon, authenticated;

create or replace function public.post_party(
  p_name text, p_city text, p_venue text, p_date date, p_time text,
  p_price numeric, p_music text, p_link text, p_note text
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  n int; new_id uuid; note text;
  nolink constant text := '(https?:|www\.|\.(com|ca|net|org|io|ly|co)\M)';
begin
  if uid is null then raise exception 'sign in first' using errcode = '28000'; end if;
  p_name := btrim(coalesce(p_name, '')); p_venue := btrim(coalesce(p_venue, '')); p_note := btrim(coalesce(p_note, ''));
  p_time := btrim(coalesce(p_time, '')); p_link := btrim(coalesce(p_link, ''));
  if char_length(p_name) not between 3 and 80 or p_name ~* nolink then raise exception 'bad name' using errcode = '23514'; end if;
  if p_city not in ('Brampton','Mississauga','Toronto','Vaughan') then raise exception 'bad city' using errcode = '23514'; end if;
  if char_length(p_venue) not between 2 and 80 or p_venue ~* nolink then raise exception 'bad venue' using errcode = '23514'; end if;
  if p_date is null or p_date < current_date or p_date > current_date + 90 then raise exception 'bad date' using errcode = '23514'; end if;
  if p_time <> '' and p_time !~ '^(1[0-2]|[1-9]):[0-5][0-9] (AM|PM)$' then raise exception 'bad time' using errcode = '23514'; end if;
  if p_price is not null and (p_price < 0 or p_price > 500) then raise exception 'bad price' using errcode = '23514'; end if;
  if p_music not in ('Afrobeats','Bollywood & Punjabi','Techno','House','Hip hop & R&B','Latin','Dancehall & Caribbean','Electronic','Open format') then
    raise exception 'bad music' using errcode = '23514'; end if;
  if p_link <> '' and (p_link !~ '^https://[^[:space:]]+$' or char_length(p_link) > 300) then raise exception 'bad link' using errcode = '23514'; end if;
  if char_length(p_note) > 140 or p_note ~* nolink then raise exception 'bad note' using errcode = '23514'; end if;

  select count(*) into n from public.party_posts where user_id = uid and created_at > now() - interval '1 day';
  if n >= 3 then raise exception 'daily limit reached' using errcode = 'P0001'; end if;
  if exists (select 1 from public.listings where lower(name) = lower(p_name) and city = p_city and event_date = p_date) then
    raise exception 'already posted' using errcode = '23505'; end if;

  note := 'Posted by a member, not verified.' || case when p_time <> '' then ' Starts ' || p_time || '.' else '' end
          || case when p_note <> '' then ' ' || p_note else '' end;
  insert into public.listings (kind, name, city, address, type, moods, good_for, price_from, price_note, indoor, adult_only,
                               event_date, music, source_url, checked_on, status)
  values ('event', p_name, p_city, p_venue, 'Night out', array['Hype'], array['Friends'], p_price, left(note, 220), true, true,
          p_date, p_music, p_link, current_date, 'live')
  returning id into new_id;
  insert into public.party_posts (listing_id, user_id) values (new_id, uid);
  return new_id;
end $$;
revoke all on function public.post_party(text,text,text,date,text,numeric,text,text,text) from public, anon;
grant execute on function public.post_party(text,text,text,date,text,numeric,text,text,text) to authenticated;

-- Three different people flagging a member-posted party hides it. Curated listings are never auto-hidden.
create or replace function public.hide_flagged_party() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.party_posts where listing_id = new.listing_id)
     and (select count(distinct user_id) from public.flags where listing_id = new.listing_id) >= 3 then
    update public.listings set status = 'hidden' where id = new.listing_id;
  end if;
  return new;
end $$;
revoke all on function public.hide_flagged_party() from public, anon, authenticated;
drop trigger if exists flags_hide_party on public.flags;
create trigger flags_hide_party after insert on public.flags for each row execute function public.hide_flagged_party();
