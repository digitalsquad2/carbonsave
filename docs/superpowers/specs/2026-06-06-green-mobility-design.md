# Green Mobility App — Design Spec
**Date:** 2026-06-06  
**Stack:** Next.js 14 App Router + Supabase  
**Platform:** Mobile web PWA (Android + iOS)  
**Target users:** Young Malaysians (students, young professionals)

---

## What We're Building

A gamified green-mobility PWA where users log trips, earn points based on CO₂ saved versus driving, and redeem points for real rewards (ZUS Coffee, Kenanga, etc.). The core loop is: **travel green → log trip → earn points → redeem + compete**.

---

## Architecture

**Frontend:** Next.js 14 App Router, PWA (web manifest + service worker). Tailwind CSS, mobile-first.

**Backend:** Supabase — Postgres DB, Auth (email + Google/Apple SSO), Realtime (feed + leaderboard), Storage (avatars).

**Hosting:** Vercel (Next.js), Supabase free tier.

**Project structure:**
```
app/
  (auth)/           # login, register, onboarding
  (app)/            # protected routes
    dashboard/      # home feed + daily summary
    trip/           # log trip, active tracking
    leaderboard/    # weekly/all-time boards
    rewards/        # catalog + redemption
    profile/        # user stats, history
    feed/           # activity feed
    admin/          # admin panel (reward management)
  api/              # route handlers (trip save, points calc, leaderboard)
```

---

## Carbon Savings Formula

Source: UK Government GHG Conversion Factors / EEA (cited consistently in-app and thesis).

```
Carbon Saved (kg CO₂e) = Distance (km) × (0.192 − mode_factor)
Points Earned = Carbon Saved × 100
```

**Emission factors:**

| Mode       | Factor (kg CO₂e/km) |
|------------|---------------------|
| Car        | 0.192 (baseline)    |
| Motorcycle | 0.103               |
| Bus        | 0.105               |
| Train      | 0.041               |
| Bicycle    | 0.000               |
| Walking    | 0.000               |

Example: 10 km by train → 1.51 kg CO₂ saved → 151 points.

Carbon saved is floored at 0 — motorcycle vs car baseline yields positive savings (0.089 kg/km), but if a user sets motorcycle as their baseline and rides a motorcycle, savings = 0, not negative.

Emission factors are stored in the `emission_factors` table and tunable by admin without a code deploy.

---

## Data Model

**users**
```
id, username, avatar_url, email,
baseline_mode (car|motorcycle),
home_lat, home_lng,
total_points, total_co2_saved_kg, streak_days,
created_at
```

**trips**
```
id, user_id, transport_mode, distance_km,
co2_saved_kg, points_earned,
route_polyline (optional GPS path),
started_at, ended_at,
status (pending|verified|flagged)
```

**points_ledger**
```
id, user_id, trip_id, reward_id,
type (earn|redeem), amount, created_at
```

**rewards**
```
id, name, description, partner,
points_cost, stock_count, expires_at, is_active
```

**redemptions**
```
id, user_id, reward_id, voucher_code,
redeemed_at, status (pending|used|expired)
```

**activity_feed**
```
id, user_id, type (trip|kudos|streak|redemption),
payload (jsonb), created_at
```

**emission_factors**
```
mode, factor_kg_per_km
```

**follows**
```
follower_id, following_id, created_at
```

**challenges**
```
id, title, description, type (streak|co2_goal|trip_count),
target_value, duration_days, points_reward, is_active
```

**user_challenges**
```
id, user_id, challenge_id, progress, completed_at, status
```

---

## Features

### Auth & Onboarding
- Email/password + Google/Apple SSO via Supabase Auth
- Onboarding: choose username, upload avatar, select baseline transport mode (car/motorcycle) — required for carbon savings to be meaningful
- Account deletion + data export (PDPA compliance)

### Trip Logging
- Manual transport mode selection (walk, cycle, bus, train, motorcycle)
- GPS tracks distance in background while trip is active
- Auto mode detection: GPS speed patterns suggest likely mode (user can override)
- Basic sanity checks on save: flag if speed exceeds mode maximum (e.g. walk > 10 km/h)
- On trip end: show CO₂ saved, points earned, relatable equivalent ("= 3 phone charges")
- Trip auto-posted to activity feed

### Dashboard
- Today's CO₂ saved + points earned
- Running total CO₂ saved (kg) with relatable equivalences
- Current points balance
- Active streak counter (days)
- Quick "Start Trip" CTA

### Activity Feed
- Chronological trip cards from followed users + self
- Kudos reactions on trips
- Shareable trip summary cards (optimised for WhatsApp / Instagram Stories)
- Supabase Realtime for live updates

### Leaderboard
- Two boards: by CO₂ saved, by points
- Two scopes: global, friends-only
- Weekly reset every Monday 00:00 MYT; all-time board never resets
- User's own rank always visible even if outside top 10

### Challenges & Streaks
- Pre-defined challenges: "5 days car-free", "Save 10 kg CO₂ this week", "Log 20 trips"
- Streak tracked daily — any verified trip keeps streak alive
- Completing a challenge awards bonus points
- Admin can create/toggle challenges

### Rewards
- Catalog of voucher rewards (ZUS Coffee, Kenanga, etc.)
- Each reward has a points cost, stock count, and optional expiry
- Redemption reveals a unique voucher code
- Redemption history in profile
- Stock depletes on redemption; admin manages replenishment

### Admin Panel
- Manage reward catalog (add/edit/deactivate, upload voucher codes in bulk)
- View redemptions + stock levels
- Manage challenges (create/toggle)
- Tune emission factors

### Profile
- Username, avatar, join date
- Total stats: CO₂ saved, trips, points earned, points spent
- Trip history list
- Followers / following count
- Badges earned from challenges

---

## Key UX Flows

**Log a trip:**
1. Tap "Start Trip" on dashboard
2. Select transport mode (auto-suggestion shown if GPS speed available)
3. GPS records distance in background
4. Tap "End Trip" → server validates → CO₂ saved + points shown
5. Trip card posted to feed

**Redeem a reward:**
1. Browse rewards catalog (filtered by affordable with current points)
2. Tap reward → confirm points spend
3. Voucher code revealed on screen + saved to redemption history

**Leaderboard:**
1. Weekly board resets Monday 00:00 MYT
2. User sees global or friends-only toggle
3. Own rank pinned at bottom if outside top 10

---

## Non-Functional Requirements

- PWA installable on Android (Add to Home Screen) and iOS (Safari share → Add to Home Screen)
- Offline-friendly: dashboard readable offline, trip data queued and synced on reconnect
- PDPA-compliant: explicit location permission prompt, option to delete account + export data
- GPS location used only during active trip, not stored raw beyond route polyline

---

## Out of Scope (this build)

- Native app (React Native / Capacitor)
- Direct partner API integration (admin provides codes manually)
- Team / corporate mode
- Anti-fraud hardening beyond basic speed sanity checks
- Public API
