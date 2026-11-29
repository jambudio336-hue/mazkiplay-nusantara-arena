alter table matches add column region text not null default 'id';
alter table matches add column queue_slot int;

create table queue (
  id bigserial primary key,
  user_id uuid not null references profiles on delete cascade,
  hero_id text not null,
  mode text not null default 'casual',
  joined_at timestamptz not null default now(),
  match_id uuid references matches on delete set null,
  unique (user_id)
);

create table rate_limits (
  key text primary key,
  count int not null default 0,
  window_start timestamptz not null default now()
);

create table gacha_log (
  id bigserial primary key,
  user_id uuid not null references profiles on delete cascade,
  hero_id text not null,
  rarity text not null,
  created_at timestamptz not null default now()
);

create table purchases (
  id bigserial primary key,
  user_id uuid not null references profiles on delete cascade,
  sku text not null,
  price int not null,
  currency text not null,
  created_at timestamptz not null default now()
);

alter table queue      enable row level security;
alter table gacha_log  enable row level security;
alter table purchases  enable row level security;

create policy q_read on queue for select using (true);
create policy g_self on gacha_log for select using (auth.uid() = user_id);
create policy p_self on purchases for select using (auth.uid() = user_id);

-- helper rate limit, dipakai Edge Function
create or replace function bump_rate(p_key text, p_limit int, p_window int)
returns boolean language plpgsql security definer as $$
declare c int;
begin
  insert into rate_limits (key, count, window_start) values (p_key, 1, now())
  on conflict (key) do update set
    count = case when rate_limits.window_start < now() - (p_window || ' seconds')::interval
                 then 1 else rate_limits.count + 1 end,
    window_start = case when rate_limits.window_start < now() - (p_window || ' seconds')::interval
                        then now() else rate_limits.window_start end
  returning count into c;
  return c <= p_limit;
end $$;
