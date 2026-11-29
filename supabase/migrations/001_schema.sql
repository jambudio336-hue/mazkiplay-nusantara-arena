create extension if not exists pgcrypto;

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique not null,
  coins bigint not null default 1000 check (coins >= 0),
  diamonds int not null default 50 check (diamonds >= 0),
  stars int not null default 0,
  mmr int not null default 0,
  pity int not null default 0,
  created_at timestamptz not null default now()
);

create table heroes (
  id text primary key,
  name text not null,
  role text not null,
  weapon text not null,
  passive text not null,
  base_hp int not null,
  base_atk int not null,
  price_coin int not null default 8000,
  price_diamond int not null default 0
);

create table hero_owned (
  user_id uuid references profiles on delete cascade,
  hero_id text references heroes,
  primary key (user_id, hero_id)
);

create table matches (
  id uuid primary key default gen_random_uuid(),
  mode text not null default 'casual' check (mode in ('casual','ranked')),
  status text not null default 'lobby' check (status in ('lobby','live','done')),
  winner_team int,
  started_at timestamptz default now(),
  ended_at timestamptz
);

create table match_players (
  match_id uuid references matches on delete cascade,
  user_id uuid references profiles on delete cascade,
  hero_id text,
  team int not null,
  kills int not null default 0,
  deaths int not null default 0,
  gold int not null default 0,
  is_mvp boolean not null default false,
  primary key (match_id, user_id)
);

create table ledger (
  id bigserial primary key,
  user_id uuid references profiles on delete cascade,
  currency text not null check (currency in ('coin','diamond','star')),
  delta int not null,
  reason text not null,
  created_at timestamptz not null default now()
);

create index ledger_user_idx on ledger(user_id, created_at desc);
