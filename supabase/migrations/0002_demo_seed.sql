-- ============================================================================
--  Demo seed — a fully-populated "Maya" account for demonstrations.
--  Run AFTER 0001_init.sql, in the Supabase SQL Editor (uses the service role).
--
--  Login:  demo@greenmobility.app   /   demo123456
--
--  Idempotent: safe to run multiple times — it wipes the demo users first.
--  CO₂/points match the app formulas: saved = (0.192 - factor)*km, pts = round(saved*100).
-- ============================================================================

create extension if not exists pgcrypto;

-- ── Rewards catalogue (only seed if empty, so we don't duplicate) ───────────
insert into rewards (name, description, partner, points_cost, stock_count, is_active)
select * from (values
  ('Free oat latte',          'Redeem at any participating cafe',   'Bean & Leaf',  600,  50, true),
  ('€5 transit credit',       'Top up your travel card',            'CityTransit',  950,  40, true),
  ('Plant a real tree',       'We plant one in your name',          'One Tree',    1200, 100, true),
  ('15% bike tune-up',        'Service voucher at partner shops',   'Velo Co.',     800,  30, true),
  ('€3 market voucher',       'Spend on fresh local produce',       'GreenGrocer',  500,  60, true),
  ('Botanic garden day pass', 'A day out among the plants',         'ParkLife',     700,  25, true)
) as v(name, description, partner, points_cost, stock_count, is_active)
where not exists (select 1 from rewards);

-- Voucher codes for any reward that has none yet (10 each)
insert into voucher_codes (reward_id, code, claimed)
select r.id, 'GM-' || upper(substr(md5(r.id::text || g::text), 1, 8)), false
from rewards r
cross join generate_series(1, 10) as g
where not exists (select 1 from voucher_codes vc where vc.reward_id = r.id);

do $$
declare
  demo_id   uuid := '11111111-1111-1111-1111-111111111111';
  theo_id   uuid := '22222222-2222-2222-2222-222222222222';
  priya_id  uuid := '33333333-3333-3333-3333-333333333333';
  sam_id    uuid := '44444444-4444-4444-4444-444444444444';
  dani_id   uuid := '55555555-5555-5555-5555-555555555555';
  r_coffee  uuid;
  r_transit uuid;
  r_tree    uuid;
  d         date;
  i         int;
  km        numeric;
  saved     numeric;
  pts       int;
  modes     text[]   := array['bicycle','train','walk','bus','bicycle','train','walk'];
  kms       numeric[]:= array[6.2, 11.0, 1.8, 4.5, 7.1, 9.3, 2.4];
  factors   jsonb    := '{"bicycle":0,"walk":0,"train":0.041,"bus":0.105}';
  the_mode  text;
  factor    numeric;
  trip_id   uuid;
  total_co2 numeric := 0;
  total_pts int := 0;
begin
  -- ── Clean any prior demo data (cascades through FKs) ──────────────────────
  delete from auth.users where id in (demo_id, theo_id, priya_id, sam_id, dani_id);

  -- ── Auth users (email pre-confirmed → no confirmation email needed) ───────
  -- NOTE: the token columns MUST be '' (empty string), not NULL. GoTrue's login
  -- query runs string ops on them and errors with "database error querying
  -- schema" if they are NULL on a manually-inserted row.
  insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                          email_confirmed_at, created_at, updated_at,
                          raw_app_meta_data, raw_user_meta_data,
                          confirmation_token, recovery_token,
                          email_change, email_change_token_new, email_change_token_current,
                          phone_change, phone_change_token, reauthentication_token)
  select v.id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         v.email, crypt('demo123456', gen_salt('bf')),
         now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}',
         '', '', '', '', '', '', '', ''
  from (values
    (demo_id,  'demo@greenmobility.app'),
    (theo_id,  'theo@greenmobility.app'),
    (priya_id, 'priya@greenmobility.app'),
    (sam_id,   'sam@greenmobility.app'),
    (dani_id,  'dani@greenmobility.app')
  ) as v(id, email);

  -- Identities (required for email/password sign-in on some Supabase versions)
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values
    (gen_random_uuid(), demo_id,  demo_id::text,  jsonb_build_object('sub', demo_id::text,  'email','demo@greenmobility.app'),  'email', now(), now(), now()),
    (gen_random_uuid(), theo_id,  theo_id::text,  jsonb_build_object('sub', theo_id::text,  'email','theo@greenmobility.app'),  'email', now(), now(), now()),
    (gen_random_uuid(), priya_id, priya_id::text, jsonb_build_object('sub', priya_id::text, 'email','priya@greenmobility.app'), 'email', now(), now(), now()),
    (gen_random_uuid(), sam_id,   sam_id::text,   jsonb_build_object('sub', sam_id::text,   'email','sam@greenmobility.app'),   'email', now(), now(), now()),
    (gen_random_uuid(), dani_id,  dani_id::text,  jsonb_build_object('sub', dani_id::text,  'email','dani@greenmobility.app'),  'email', now(), now(), now());

  -- ── Friends' profiles (give the leaderboard some competition) ─────────────
  insert into users (id, username, email, baseline_mode, total_points, total_co2_saved_kg, streak_days, last_trip_date, created_at)
  values
    (theo_id,  'theo.rides',  'theo@greenmobility.app',  'car', 6240, 217.4, 9,  current_date - 1, now() - interval '120 days'),
    (priya_id, 'priya.green', 'priya@greenmobility.app', 'car', 5410, 189.2, 16, current_date,     now() - interval '110 days'),
    (sam_id,   'sam.w',       'sam@greenmobility.app',   'car', 3720, 98.4,  4,  current_date - 2, now() - interval '60 days'),
    (dani_id,  'dani.k',      'dani@greenmobility.app',  'car', 4180, 112.0, 6,  current_date - 1, now() - interval '80 days');

  -- ── Demo user's profile (totals get recomputed from trips below) ──────────
  insert into users (id, username, email, baseline_mode, total_points, total_co2_saved_kg,
                     streak_days, last_trip_date, is_admin, created_at)
  values (demo_id, 'maya', 'demo@greenmobility.app', 'car', 0, 0, 7, current_date, false,
          now() - interval '95 days');

  -- ── Demo user's last 7 days of trips (one per day → 7-day streak) ─────────
  for i in 0..6 loop
    d        := current_date - (6 - i);
    the_mode := modes[i + 1];
    km       := kms[i + 1];
    factor   := (factors ->> the_mode)::numeric;
    saved    := round((0.192 - factor) * km, 3);
    pts      := round(saved * 100);
    total_co2 := total_co2 + saved;
    total_pts := total_pts + pts;

    insert into trips (user_id, transport_mode, distance_km, co2_saved_kg, points_earned,
                       started_at, ended_at, status, created_at)
    values (demo_id, the_mode, km, saved, pts,
            d + time '08:10', d + time '08:42', 'verified', d + time '08:42')
    returning id into trip_id;

    insert into points_ledger (user_id, trip_id, type, amount, created_at)
    values (demo_id, trip_id, 'earn', pts, d + time '08:42');

    insert into activity_feed (user_id, type, payload, created_at)
    values (demo_id, 'trip',
            jsonb_build_object('trip_id', trip_id, 'mode', the_mode,
                               'distance_km', km, 'co2_saved_kg', saved, 'points_earned', pts),
            d + time '08:42');
  end loop;

  -- Add deeper history so lifetime totals look established (older verified trips)
  insert into trips (user_id, transport_mode, distance_km, co2_saved_kg, points_earned, status, created_at)
  select demo_id, 'bicycle', 8.0, round(0.192 * 8.0, 3), round(0.192 * 8.0 * 100),
         'verified', now() - (g || ' days')::interval
  from generate_series(10, 90, 4) as g;

  -- Recompute demo totals from ALL their trips so the dashboard/profile are consistent
  update users u set
    total_co2_saved_kg = round(t.sum_co2, 3),
    total_points       = t.sum_pts
  from (
    select user_id, sum(co2_saved_kg) as sum_co2, sum(points_earned) as sum_pts
    from trips where user_id = demo_id and status = 'verified' group by user_id
  ) t
  where u.id = demo_id and u.id = t.user_id;

  -- Spend some points so "points spent" / redemptions have data
  update users set total_points = total_points - 600 where id = demo_id;

  -- ── Follows (demo follows the 4 friends, 2 follow back) ───────────────────
  insert into follows (follower_id, following_id) values
    (demo_id, theo_id), (demo_id, priya_id), (demo_id, sam_id), (demo_id, dani_id),
    (theo_id, demo_id), (priya_id, demo_id)
  on conflict do nothing;

  -- ── Friends' activity (so the feed isn't just the demo user) ──────────────
  insert into activity_feed (user_id, type, payload, created_at) values
    (theo_id,  'trip',   jsonb_build_object('mode','bicycle','distance_km',8.1,'co2_saved_kg',1.556,'points_earned',156,'kudos', jsonb_build_object(demo_id::text, true)), now() - interval '12 minutes'),
    (priya_id, 'streak', jsonb_build_object('streak_days',16),                                                          now() - interval '1 hour'),
    (sam_id,   'trip',   jsonb_build_object('mode','train','distance_km',42,'co2_saved_kg',6.342,'points_earned',634),  now() - interval '3 hours'),
    (dani_id,  'trip',   jsonb_build_object('mode','walk','distance_km',3.4,'co2_saved_kg',0.653,'points_earned',65),   now() - interval '5 hours');

  -- ── A redemption for the demo user (coffee reward, if one exists) ─────────
  select id into r_coffee  from rewards where name ilike '%coffee%' or name ilike '%latte%' limit 1;
  select id into r_transit from rewards where name ilike '%transit%' or partner ilike '%transit%' limit 1;
  select id into r_tree    from rewards where name ilike '%tree%' limit 1;

  if r_coffee is not null then
    insert into redemptions (user_id, reward_id, voucher_code, status, redeemed_at)
    values (demo_id, r_coffee, 'DEMO-COFFEE-2026', 'used', now() - interval '2 days');
    insert into points_ledger (user_id, reward_id, type, amount, created_at)
    values (demo_id, r_coffee, 'redeem', -600, now() - interval '2 days');
    insert into activity_feed (user_id, type, payload, created_at)
    values (demo_id, 'redemption', jsonb_build_object('reward_name', (select name from rewards where id = r_coffee), 'points_cost', 600), now() - interval '2 days');
  end if;

  raise notice 'Demo seed complete. Login: demo@greenmobility.app / demo123456';
end $$;
