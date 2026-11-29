-- Security hardening for public game APIs.
-- Keep only intentionally public leaderboard fields readable by everyone.
alter table public.rate_limits enable row level security;
revoke all on table public.rate_limits from anon, authenticated;
grant all on table public.rate_limits to service_role;

drop policy if exists p_profiles_read on public.profiles;
create policy p_profiles_select_self on public.profiles
  for select to authenticated using (auth.uid() = id);

drop policy if exists p_owned_read on public.hero_owned;
create policy p_owned_select_self on public.hero_owned
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists q_read on public.queue;
create policy q_select_self on public.queue
  for select to authenticated using (auth.uid() = user_id);

create table if not exists public.public_leaderboard (
  user_id uuid primary key,
  username text not null,
  mmr int not null default 0,
  stars int not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.public_leaderboard enable row level security;
drop policy if exists public_leaderboard_read on public.public_leaderboard;
create policy public_leaderboard_read on public.public_leaderboard
  for select to anon, authenticated using (true);
revoke insert, update, delete, truncate, references, trigger on public.public_leaderboard from anon, authenticated;
grant select on public.public_leaderboard to anon, authenticated;

insert into public.public_leaderboard (user_id, username, mmr, stars)
select id, username, mmr, stars from public.profiles
on conflict (user_id) do update set
  username = excluded.username,
  mmr = excluded.mmr,
  stars = excluded.stars,
  updated_at = now();

create or replace function public.sync_public_leaderboard()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if tg_op = 'DELETE' then
    delete from public.public_leaderboard where user_id = old.id;
    return old;
  end if;

  insert into public.public_leaderboard (user_id, username, mmr, stars)
  values (new.id, new.username, new.mmr, new.stars)
  on conflict (user_id) do update set
    username = excluded.username,
    mmr = excluded.mmr,
    stars = excluded.stars,
    updated_at = now();
  return new;
end;
$$;

drop trigger if exists t_sync_public_leaderboard on public.profiles;
create trigger t_sync_public_leaderboard
after insert or update of username, mmr, stars or delete on public.profiles
for each row execute function public.sync_public_leaderboard();

create or replace view public.leaderboard
with (security_invoker = true)
as
select user_id as id, username, mmr, stars,
       row_number() over (order by mmr desc, stars desc) as rank
from public.public_leaderboard
order by mmr desc, stars desc
limit 100;
grant select on public.leaderboard to anon, authenticated;

-- These privileged RPCs are called only by trusted Edge Functions using service_role.
alter function public.grant_reward(uuid, boolean, boolean) set search_path = public, pg_temp;
revoke execute on function public.grant_reward(uuid, boolean, boolean) from public, anon, authenticated;
grant execute on function public.grant_reward(uuid, boolean, boolean) to service_role;

alter function public.grant_hero(uuid, text) set search_path = public, pg_temp;
revoke execute on function public.grant_hero(uuid, text) from public, anon, authenticated;
grant execute on function public.grant_hero(uuid, text) to service_role;

alter function public.settle_bot_match(uuid, integer) set search_path = public, pg_temp;
revoke execute on function public.settle_bot_match(uuid, integer) from public, anon, authenticated;
grant execute on function public.settle_bot_match(uuid, integer) to service_role;

alter function public.bump_rate(text, integer, integer) set search_path = public, pg_temp;
revoke execute on function public.bump_rate(text, integer, integer) from public, anon, authenticated;
grant execute on function public.bump_rate(text, integer, integer) to service_role;

revoke execute on function public.sync_public_leaderboard() from public, anon, authenticated;
