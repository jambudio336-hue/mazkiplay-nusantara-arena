-- Persistent, server-authoritative hero skill progression.
create table if not exists public.hero_skill_upgrades (
  user_id uuid not null references public.profiles(id) on delete cascade,
  hero_id text not null references public.heroes(id) on delete cascade,
  skill_slot smallint not null check (skill_slot between 0 and 2),
  level smallint not null default 0 check (level between 0 and 10),
  updated_at timestamptz not null default now(),
  primary key (user_id, hero_id, skill_slot)
);
alter table public.hero_skill_upgrades enable row level security;
grant select on public.hero_skill_upgrades to authenticated;
drop policy if exists "read own skill upgrades" on public.hero_skill_upgrades;
create policy "read own skill upgrades" on public.hero_skill_upgrades
  for select to authenticated using (auth.uid() = user_id);
revoke insert, update, delete on public.hero_skill_upgrades from anon, authenticated;

create or replace function public.buy_skill_upgrade(p_user uuid, p_hero text, p_slot smallint)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  current_level smallint;
  next_level smallint;
  cost bigint;
  balance bigint;
begin
  if p_slot < 0 or p_slot > 2 then return jsonb_build_object('ok',false,'reason','invalid_slot'); end if;
  if not exists (select 1 from heroes where id = p_hero) then return jsonb_build_object('ok',false,'reason','hero_not_found'); end if;
  if p_hero not in ('wiro','gatotkaca','semar','petruk','gareng','arjuna')
     and not exists (select 1 from hero_owned where user_id=p_user and hero_id=p_hero) then
    return jsonb_build_object('ok',false,'reason','hero_locked');
  end if;
  insert into hero_skill_upgrades(user_id,hero_id,skill_slot,level)
  values(p_user,p_hero,p_slot,0) on conflict do nothing;
  select level into current_level from hero_skill_upgrades
    where user_id=p_user and hero_id=p_hero and skill_slot=p_slot for update;
  if current_level >= 10 then return jsonb_build_object('ok',false,'reason','max_level','level',current_level); end if;
  next_level := current_level + 1;
  cost := 500 * next_level * next_level;
  select coins into balance from profiles where id=p_user for update;
  if balance is null then return jsonb_build_object('ok',false,'reason','profile_missing'); end if;
  if balance < cost then return jsonb_build_object('ok',false,'reason','poor','cost',cost,'balance',balance); end if;
  update profiles set coins=coins-cost where id=p_user;
  update hero_skill_upgrades set level=next_level,updated_at=now()
    where user_id=p_user and hero_id=p_hero and skill_slot=p_slot;
  insert into ledger(user_id,currency,delta,reason) values(p_user,'coin',-cost,'skill_upgrade:'||p_hero||':'||p_slot||':'||next_level);
  return jsonb_build_object('ok',true,'level',next_level,'cost',cost,'balance',balance-cost);
end $$;
revoke all on function public.buy_skill_upgrade(uuid,text,smallint) from public, anon, authenticated;
grant execute on function public.buy_skill_upgrade(uuid,text,smallint) to service_role;
