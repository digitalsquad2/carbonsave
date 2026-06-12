# Green Mobility App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a gamified green-mobility PWA where users log trips, earn points from CO₂ saved versus driving, and redeem points for rewards, with social leaderboards and challenges.

**Architecture:** Next.js 14 App Router PWA frontend, Supabase for Postgres/Auth/Realtime/Storage. Carbon math runs server-side in API route handlers and a shared lib module. Row Level Security enforces per-user data access.

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, Supabase (Postgres + Auth + Realtime + Storage), Vitest + Testing Library, next-pwa.

---

## File Structure

```
lib/
  carbon.ts              # emission factors, carbon-saved + points math (pure functions)
  supabase/client.ts     # browser Supabase client
  supabase/server.ts     # server Supabase client (cookies)
  types.ts               # shared DB row types
app/
  (auth)/login/page.tsx
  (auth)/register/page.tsx
  (auth)/onboarding/page.tsx
  (app)/dashboard/page.tsx
  (app)/trip/page.tsx
  (app)/leaderboard/page.tsx
  (app)/rewards/page.tsx
  (app)/feed/page.tsx
  (app)/profile/page.tsx
  (app)/admin/page.tsx
  api/trips/route.ts       # POST save trip (validates + computes points)
  api/rewards/redeem/route.ts
  api/leaderboard/route.ts
supabase/
  migrations/0001_init.sql # all tables + RLS + seed emission_factors
tests/
  carbon.test.ts
  api-trips.test.ts
```

---

## Task 1: Project scaffold

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.mjs`, `tailwind.config.ts`, `app/layout.tsx`, `app/globals.css`

- [ ] **Step 1: Scaffold Next.js + TypeScript + Tailwind**

Run: `npx create-next-app@latest . --typescript --tailwind --app --no-src-dir --import-alias "@/*"`
Expected: project files created in current dir.

- [ ] **Step 2: Install dependencies**

Run: `npm install @supabase/supabase-js @supabase/ssr next-pwa && npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom`
Expected: packages added.

- [ ] **Step 3: Add vitest config**

Create `vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config'
export default defineConfig({
  test: { environment: 'jsdom', globals: true, setupFiles: ['./tests/setup.ts'] },
})
```
Create `tests/setup.ts`:
```ts
import '@testing-library/jest-dom/vitest'
```

- [ ] **Step 4: Verify dev server boots**

Run: `npm run build`
Expected: build succeeds.

- [ ] **Step 5: Commit**

```bash
git init && git add -A && git commit -m "chore: scaffold Next.js PWA project"
```

---

## Task 2: Carbon math library (TDD)

**Files:**
- Create: `lib/carbon.ts`
- Test: `tests/carbon.test.ts`

- [ ] **Step 1: Write failing test**

```ts
// tests/carbon.test.ts
import { describe, it, expect } from 'vitest'
import { EMISSION_FACTORS, carbonSaved, pointsFromCarbon } from '@/lib/carbon'

describe('carbon', () => {
  it('train 10km saves 1.51kg vs car', () => {
    expect(carbonSaved('train', 10, 'car')).toBeCloseTo(1.51, 2)
  })
  it('points = saved * 100', () => {
    expect(pointsFromCarbon(1.51)).toBe(151)
  })
  it('floors negative savings at 0', () => {
    expect(carbonSaved('motorcycle', 10, 'motorcycle')).toBe(0)
  })
  it('walk has zero factor', () => {
    expect(EMISSION_FACTORS.walk).toBe(0)
  })
})
```

- [ ] **Step 2: Run test, verify fail**

Run: `npx vitest run tests/carbon.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 3: Implement**

```ts
// lib/carbon.ts
export type Mode = 'car' | 'motorcycle' | 'bus' | 'train' | 'bicycle' | 'walk'
export const EMISSION_FACTORS: Record<Mode, number> = {
  car: 0.192, motorcycle: 0.103, bus: 0.105, train: 0.041, bicycle: 0, walk: 0,
}
export function carbonSaved(mode: Mode, km: number, baseline: 'car' | 'motorcycle'): number {
  const saved = (EMISSION_FACTORS[baseline] - EMISSION_FACTORS[mode]) * km
  return Math.max(0, saved)
}
export function pointsFromCarbon(kg: number): number {
  return Math.round(kg * 100)
}
```

- [ ] **Step 4: Run test, verify pass**

Run: `npx vitest run tests/carbon.test.ts`
Expected: PASS (4 tests).

- [ ] **Step 5: Commit**

```bash
git add lib/carbon.ts tests/carbon.test.ts && git commit -m "feat: carbon savings + points math"
```

---

## Task 3: Database schema + RLS

**Files:**
- Create: `supabase/migrations/0001_init.sql`

- [ ] **Step 1: Write migration**

```sql
-- supabase/migrations/0001_init.sql
create table emission_factors (
  mode text primary key,
  factor_kg_per_km numeric not null
);
insert into emission_factors(mode, factor_kg_per_km) values
  ('car',0.192),('motorcycle',0.103),('bus',0.105),('train',0.041),('bicycle',0),('walk',0);

create table users (
  id uuid primary key references auth.users on delete cascade,
  username text unique not null,
  avatar_url text,
  email text,
  baseline_mode text not null default 'car',
  home_lat double precision, home_lng double precision,
  total_points int not null default 0,
  total_co2_saved_kg numeric not null default 0,
  streak_days int not null default 0,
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
  started_at timestamptz, ended_at timestamptz,
  status text not null default 'verified',
  created_at timestamptz not null default now()
);

create table points_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users on delete cascade,
  trip_id uuid references trips on delete set null,
  reward_id uuid,
  type text not null,
  amount int not null,
  created_at timestamptz not null default now()
);

create table rewards (
  id uuid primary key default gen_random_uuid(),
  name text not null, description text, partner text,
  points_cost int not null, stock_count int not null default 0,
  expires_at timestamptz, is_active boolean not null default true
);

create table redemptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users on delete cascade,
  reward_id uuid not null references rewards,
  voucher_code text not null,
  redeemed_at timestamptz not null default now(),
  status text not null default 'used'
);

create table activity_feed (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users on delete cascade,
  type text not null, payload jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table follows (
  follower_id uuid not null references users on delete cascade,
  following_id uuid not null references users on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id)
);

create table challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null, description text,
  type text not null, target_value numeric not null,
  duration_days int not null, points_reward int not null,
  is_active boolean not null default true
);

create table user_challenges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users on delete cascade,
  challenge_id uuid not null references challenges on delete cascade,
  progress numeric not null default 0,
  completed_at timestamptz, status text not null default 'active'
);

alter table users enable row level security;
alter table trips enable row level security;
alter table redemptions enable row level security;
create policy "own profile" on users for all using (auth.uid() = id);
create policy "read all profiles" on users for select using (true);
create policy "own trips write" on trips for all using (auth.uid() = user_id);
create policy "read all trips" on trips for select using (true);
create policy "own redemptions" on redemptions for all using (auth.uid() = user_id);
```

- [ ] **Step 2: Apply migration**

Run in Supabase SQL editor (or `supabase db push` if CLI linked).
Expected: tables created, emission_factors seeded with 6 rows.

- [ ] **Step 3: Commit**

```bash
git add supabase/migrations/0001_init.sql && git commit -m "feat: db schema + RLS"
```

---

## Task 4: Supabase clients + types

**Files:**
- Create: `lib/supabase/client.ts`, `lib/supabase/server.ts`, `lib/types.ts`, `.env.local.example`

- [ ] **Step 1: Browser client**

```ts
// lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr'
export const createClient = () =>
  createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
```

- [ ] **Step 2: Server client**

```ts
// lib/supabase/server.ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
export async function createClient() {
  const store = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => store.getAll(), setAll: (c) => c.forEach(({name,value,options}) => store.set(name,value,options)) } }
  )
}
```

- [ ] **Step 3: Env example**

```
# .env.local.example
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

- [ ] **Step 4: Commit**

```bash
git add lib/supabase .env.local.example lib/types.ts && git commit -m "feat: supabase clients + env"
```

---

## Task 5: Auth + onboarding

**Files:**
- Create: `app/(auth)/login/page.tsx`, `app/(auth)/register/page.tsx`, `app/(auth)/onboarding/page.tsx`, `middleware.ts`

- [ ] **Step 1:** Build login page with email/password + Google/Apple OAuth buttons calling `supabase.auth.signInWithOAuth`.
- [ ] **Step 2:** Build register page; on signup redirect to `/onboarding`.
- [ ] **Step 3:** Onboarding form: username, avatar upload to Storage, baseline_mode select. On submit insert into `users`.
- [ ] **Step 4:** `middleware.ts` redirects unauthenticated users from `(app)` routes to `/login`.
- [ ] **Step 5: Commit** `git commit -m "feat: auth + onboarding"`

---

## Task 6: Trip logging + save API (TDD)

**Files:**
- Create: `app/api/trips/route.ts`, `app/(app)/trip/page.tsx`
- Test: `tests/api-trips.test.ts`

- [ ] **Step 1: Write failing test** for the carbon computation path the API uses (import `carbonSaved`/`pointsFromCarbon`, assert a sample trip computes 151 points for 10km train).
- [ ] **Step 2: Run, verify fail.**
- [ ] **Step 3: Implement `POST /api/trips`** — read body `{mode, distance_km, route_polyline, started_at, ended_at}`, fetch user baseline, compute `co2_saved_kg` + `points_earned` via `lib/carbon`, run speed sanity check (distance/duration), insert trip, update `users.total_points`/`total_co2_saved_kg`, insert points_ledger + activity_feed rows.
- [ ] **Step 4: Run, verify pass.**
- [ ] **Step 5: Build `trip/page.tsx`** — Start/End Trip UI using `navigator.geolocation.watchPosition`, mode picker, posts to API, shows result.
- [ ] **Step 6: Commit** `git commit -m "feat: trip logging + save API"`

---

## Task 7: Dashboard

**Files:**
- Create: `app/(app)/dashboard/page.tsx`, `lib/equivalences.ts`

- [ ] **Step 1:** `lib/equivalences.ts` — map kg CO₂ to relatable strings ("= N phone charges", "= N trees/month").
- [ ] **Step 2:** Server component fetches user totals + today's trips; renders today saved, total saved + equivalence, points balance, streak, Start Trip CTA.
- [ ] **Step 3: Commit** `git commit -m "feat: dashboard"`

---

## Task 8: Leaderboard

**Files:**
- Create: `app/api/leaderboard/route.ts`, `app/(app)/leaderboard/page.tsx`

- [ ] **Step 1:** API returns top 10 + caller rank, params `board=co2|points` and `scope=global|friends`, `period=weekly|all`. Weekly filters trips since last Monday 00:00 MYT.
- [ ] **Step 2:** Page with board/scope/period toggles, own rank pinned at bottom.
- [ ] **Step 3: Commit** `git commit -m "feat: leaderboard"`

---

## Task 9: Activity feed + kudos + share cards

**Files:**
- Create: `app/(app)/feed/page.tsx`, `app/api/kudos/route.ts`, `app/share/[tripId]/page.tsx`

- [ ] **Step 1:** Feed lists activity_feed rows from self + followed users, Realtime subscription for live inserts.
- [ ] **Step 2:** Kudos POST toggles a reaction stored in feed payload.
- [ ] **Step 3:** Share card route renders an OG-image-friendly trip summary for WhatsApp/IG.
- [ ] **Step 4: Commit** `git commit -m "feat: activity feed + kudos + share"`

---

## Task 10: Rewards + redemption

**Files:**
- Create: `app/(app)/rewards/page.tsx`, `app/api/rewards/redeem/route.ts`

- [ ] **Step 1:** Redeem API — transaction: check balance ≥ cost and stock > 0, decrement stock, pop a voucher code, insert redemption + points_ledger (redeem), decrement user points. Reject if insufficient.
- [ ] **Step 2:** Catalog page, affordable filter, redeem confirm modal revealing code.
- [ ] **Step 3: Commit** `git commit -m "feat: rewards + redemption"`

---

## Task 11: Challenges & streaks

**Files:**
- Create: `lib/streak.ts`, challenge display in dashboard/profile

- [ ] **Step 1:** `lib/streak.ts` — given trip dates, compute current streak; bump on verified trip.
- [ ] **Step 2:** On trip save (Task 6 API), update streak + advance matching `user_challenges.progress`; award `points_reward` on completion.
- [ ] **Step 3: Commit** `git commit -m "feat: challenges + streaks"`

---

## Task 12: Profile

**Files:**
- Create: `app/(app)/profile/page.tsx`

- [ ] **Step 1:** Stats (CO₂ saved, trips, points earned/spent), trip history, follower/following counts, badges. Account delete + data export buttons.
- [ ] **Step 2: Commit** `git commit -m "feat: profile"`

---

## Task 13: Admin panel

**Files:**
- Create: `app/(app)/admin/page.tsx`, admin API routes

- [ ] **Step 1:** Gate route on `users.is_admin`.
- [ ] **Step 2:** Manage rewards (CRUD + bulk voucher code upload), view redemptions/stock, create/toggle challenges, edit emission_factors.
- [ ] **Step 3: Commit** `git commit -m "feat: admin panel"`

---

## Task 14: PWA + deploy

**Files:**
- Create: `public/manifest.json`, service worker via `next-pwa` in `next.config.mjs`, app icons

- [ ] **Step 1:** Configure next-pwa, manifest (name, icons, theme), offline fallback for dashboard.
- [ ] **Step 2:** Verify installable (Lighthouse PWA check) on `npm run build && npm start`.
- [ ] **Step 3:** Deploy to Vercel, set Supabase env vars.
- [ ] **Step 4: Commit** `git commit -m "feat: PWA manifest + deploy config"`

---

## Self-Review Notes

- Spec coverage: auth/onboarding (T5), trip+GPS+sanity (T6), carbon/points (T2,T6), dashboard+equivalences (T7), feed+kudos+share (T9), leaderboard weekly/scope (T8), challenges/streaks (T11), rewards/redemption (T10), admin (T13), profile+PDPA (T12), PWA/offline (T14). All covered.
- Auto mode detection: handled as a client-side suggestion in T6 trip UI (GPS speed → suggested mode, user overrides). Not a separate task.
- Types `Mode`, `carbonSaved`, `pointsFromCarbon` consistent across T2/T6.
