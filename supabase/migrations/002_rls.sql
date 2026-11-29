alter table profiles      enable row level security;
alter table heroes        enable row level security;
alter table hero_owned    enable row level security;
alter table matches       enable row level security;
alter table match_players enable row level security;
alter table ledger        enable row level security;

create policy p_profiles_read on profiles for select using (true);
create policy p_profiles_self on profiles for update using (auth.uid() = id);
create policy p_heroes_read on heroes for select using (true);
create policy p_owned_read on hero_owned for select using (true);
create policy p_matches_read on matches for select using (true);
create policy p_mp_read on match_players for select using (true);
create policy p_ledger_self on ledger for select using (auth.uid() = user_id);

-- client tidak boleh menulis currency langsung
create or replace function guard_currency() returns trigger
language plpgsql security definer as $$
begin
  if auth.role() = 'authenticated' then
    new.coins := old.coins;
    new.diamonds := old.diamonds;
    new.stars := old.stars;
    new.mmr := old.mmr;
  end if;
  return new;
end $$;

create trigger t_guard before update on profiles
for each row execute function guard_currency();

-- profil otomatis saat daftar
create or replace function on_new_user() returns trigger
language plpgsql security definer as $$
begin
  insert into profiles (id, username)
  values (new.id, 'pemain_' || substr(new.id::text, 1, 8));
  return new;
end $$;

create trigger t_new_user after insert on auth.users
for each row execute function on_new_user();
