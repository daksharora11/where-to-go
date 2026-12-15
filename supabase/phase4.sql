-- Group voting on plans, and "closed early" reports for venues. Run once, after phase3.sql.
alter table public.updates drop constraint if exists updates_place_check;
alter table public.updates add constraint updates_place_check check (place ~ '^(shop|party|place):[a-z0-9-]{1,60}$');

create table public.shared_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  plans jsonb not null check (jsonb_typeof(plans) = 'array' and jsonb_array_length(plans) between 1 and 3 and pg_column_size(plans) < 6000),
  created_at timestamptz not null default now()
);
create table public.group_votes (
  plan_id uuid not null references public.shared_plans on delete cascade,
  voter text not null check (char_length(voter) between 8 and 40),
  choice int not null check (choice between 0 and 2),
  primary key (plan_id, voter)
);
alter table public.shared_plans enable row level security;
alter table public.group_votes enable row level security;
revoke all on public.shared_plans, public.group_votes from anon, authenticated; -- no direct access, only the functions below

-- Signed-in people share a plan (10 a day). Anyone with the link can vote, for 24 hours.
create function public.share_plan(p_plans jsonb) returns uuid language plpgsql security definer set search_path = '' as $$
declare new_id uuid;
begin
  if auth.uid() is null then raise exception 'sign in'; end if;
  if (select count(*) from public.shared_plans where user_id = auth.uid() and created_at > now() - interval '1 day') >= 10 then raise exception 'daily limit reached'; end if;
  insert into public.shared_plans (plans) values (p_plans) returning id into new_id;
  return new_id;
end $$;

create function public.group_plan(p_id uuid) returns table (plans jsonb, created_at timestamptz, votes int[]) language sql stable security definer set search_path = '' as $$
  select p.plans, p.created_at,
    array(select count(v.voter)::int from generate_series(0, jsonb_array_length(p.plans) - 1) n
          left join public.group_votes v on v.plan_id = p.id and v.choice = n group by n order by n)
  from public.shared_plans p where p.id = p_id and p.created_at > now() - interval '24 hours'
$$;

create function public.cast_group_vote(p_id uuid, p_voter text, p_choice int) returns void language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  select jsonb_array_length(plans) into n from public.shared_plans where id = p_id and created_at > now() - interval '24 hours';
  if n is null then raise exception 'expired'; end if;
  if p_choice < 0 or p_choice >= n then raise exception 'bad choice'; end if;
  if (select count(*) from public.group_votes where plan_id = p_id) >= 200 then raise exception 'too many votes'; end if;
  insert into public.group_votes (plan_id, voter, choice) values (p_id, p_voter, p_choice)
    on conflict (plan_id, voter) do update set choice = excluded.choice;
end $$;

revoke all on function public.share_plan(jsonb), public.group_plan(uuid), public.cast_group_vote(uuid, text, int) from public, anon, authenticated;
grant execute on function public.share_plan(jsonb) to authenticated;
grant execute on function public.group_plan(uuid), public.cast_group_vote(uuid, text, int) to anon, authenticated;
