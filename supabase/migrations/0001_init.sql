-- Green Mobility App — initial schema, RLS, and seed data

-- Emission factors (admin-tunable)
create table emission_factors (
  mode text primary key,
  factor_kg_per_km numeric not null
);
insert into emission_factors(mode, factor_kg_per_km) values
  ('car',0.192),('motorcycle',0.103),('bus',0.105),
  ('train',0.041),('bicycle',0),('walk',0);

-- User profiles (1:1 with auth.users)
create table users (
  id uuid primary key references auth.users on delete cascade,
  username text unique not null,
  avatar_url text,
  email text,
  baseline_mode text not null default 'car',
  home_lat double precision,
  home_lng double precision,
  total_points int not null default 0,
  total_co2_saved_kg numeric not null default 0,
  streak_days int not null default 0,
  last_trip_date date,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users on delete cascade,
  transport_mode text not null,
  distance_km numeric not null,
  co2_saved_kg numeric not null,
  points_earned int not null,
  route_polyline text,
  started_at timestamptz,
  ended_at timestamptz,
  status text not null default 'verified',
  created_at timestamptz not null default now()
);
create index trips_user_created_idx on trips(user_id, created_at desc);

create table points_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users on delete cascade,
  trip_id uuid references trips on delete set null,
  reward_id uuid,
  type text not null,           -- earn | redeem
  amount int not null,
  created_at timestamptz not null default now()
);

create table rewards (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  partner text,
  points_cost int not null,
  stock_count int not null default 0,
  expires_at timestamptz,
  is_active boolean not null default true
);

-- Pre-loaded voucher codes per reward (admin uploads in bulk)
create table voucher_codes (
  id uuid primary key default gen_random_uuid(),
  reward_id uuid not null references rewards on delete cascade,
  code text not null,
  claimed boolean not null default false
);

create table redemptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users on delete cascade,
  reward_id uuid not null references rewards,
  voucher_code text not null,
  redeemed_at timestamptz not null default now(),
  status text not null default 'used'   -- pending | used | expired
);

create table activity_feed (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users on delete cascade,
  type text not null,           -- trip | kudos | streak | redemption
  payload jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index activity_feed_created_idx on activity_feed(created_at desc);

create table follows (
  follower_id uuid not null references users on delete cascade,
  following_id uuid not null references users on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id)
);

create table challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  type text not null,           -- streak | co2_goal | trip_count
  target_value numeric not null,
  duration_days int not null,
  points_reward int not null,
  is_active boolean not null default true
);

create table user_challenges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users on delete cascade,
  challenge_id uuid not null references challenges on delete cascade,
  progress numeric not null default 0,
  completed_at timestamptz,
  status text not null default 'active'  -- active | completed
);

-- Row Level Security
alter table users enable row level security;
alter table trips enable row level security;
alter table points_ledger enable row level security;
alter table redemptions enable row level security;
alter table activity_feed enable row level security;
alter table follows enable row level security;
alter table user_challenges enable row level security;

create policy "read all profiles" on users for select using (true);
create policy "insert own profile" on users for insert with check (auth.uid() = id);
create policy "update own profile" on users for update using (auth.uid() = id);
create policy "delete own profile" on users for delete using (auth.uid() = id);

create policy "read all trips" on trips for select using (true);
create policy "write own trips" on trips for insert with check (auth.uid() = user_id);

create policy "read own ledger" on points_ledger for select using (auth.uid() = user_id);

create policy "own redemptions" on redemptions for all using (auth.uid() = user_id);

create policy "read all activity" on activity_feed for select using (true);
create policy "write own activity" on activity_feed for insert with check (auth.uid() = user_id);

create policy "read all follows" on follows for select using (true);
create policy "manage own follows" on follows for all using (auth.uid() = follower_id);

create policy "own challenges" on user_challenges for all using (auth.uid() = user_id);

-- Public read tables (no RLS needed, but lock writes to service role)
-- emission_factors, rewards, challenges, voucher_codes are managed by admin via service role.
