# GreenGo — System Features Guide

**Travel green, earn rewards.**

GreenGo is a mobile app that rewards people for choosing greener ways to travel. Every time someone walks, cycles, or takes the bus or train instead of driving, the app works out how much carbon pollution they avoided, turns that into points, and lets them climb a leaderboard and trade those points for real rewards.

This guide explains everything the app can do, in plain language. Screenshots are included for each part.

---

## Table of Contents

1. [Overview — what the app is for](#1-overview--what-the-app-is-for)
2. [Creating an account](#2-creating-an-account)
3. [Setting up your profile](#3-setting-up-your-profile)
4. [The home dashboard](#4-the-home-dashboard)
5. [Recording a trip](#5-recording-a-trip)
6. [How carbon savings and points are worked out](#6-how-carbon-savings-and-points-are-worked-out)
7. [The leaderboard](#7-the-leaderboard)
8. [Rewards and vouchers](#8-rewards-and-vouchers)
9. [Your profile page](#9-your-profile-page)
10. [Streaks and motivation](#10-streaks-and-motivation)
11. [Social features](#11-social-features)
12. [Keeping it honest — fraud checks](#12-keeping-it-honest--fraud-checks)
13. [Guest mode](#13-guest-mode)
14. [Light and dark mode](#14-light-and-dark-mode)
15. [Privacy and account control](#15-privacy-and-account-control)
16. [Admin tools](#16-admin-tools)

---

## 1. Overview — what the app is for

The idea behind GreenGo is simple: **make low-carbon travel feel rewarding.**

- The app measures the carbon pollution a person avoids by not driving.
- It turns those savings into points and friendly comparisons (for example, "the same as the carbon a tree absorbs in a month").
- Points can be spent on real-world rewards such as coffee vouchers, transit credit, or even planting a tree.
- A leaderboard lets people compete with friends and the wider community.

The app is designed for a phone screen and uses a clean, nature-themed look built around a friendly sprout mascot.

---

## 2. Creating an account

New users sign up with just an email address and a password. Returning users log in with the same details.

| Sign up | Log in |
|---|---|
| ![Sign-up screen](screenshots/07-register.png) | ![Log-in screen](screenshots/06-login.png) |

- **Sign up** ("Join the movement") creates a brand-new account.
- **Log in** ("Welcome back") is for people who already have one.
- Each screen has a link to switch to the other, so nobody gets stuck on the wrong page.

---

## 3. Setting up your profile

The first time someone joins, the app asks a few quick questions so it can start measuring savings.

![Profile set-up screen](screenshots/08-onboarding.png)

On this screen a new member chooses:

- **A username** — the name shown on the leaderboard and to friends.
- **A profile picture** — optional; if skipped, the app shows a coloured circle with the first letter of the name.
- **Their usual way of travelling** — either **Car** or **Motorcycle**.

That last choice is important. It becomes the person's **baseline** — the "normal" travel the app compares everything against. If someone normally drives a car, then every walk, cycle, or bus trip is measured as carbon saved versus driving that car. This is why the screen says, *"Carbon saved is measured against this baseline."*

---

## 4. The home dashboard

The dashboard is the first thing people see when they open the app. It gives an at-a-glance picture of how they're doing.

![Home dashboard](screenshots/01-dashboard.png)

From top to bottom, it shows:

- **A friendly greeting** with today's date and the member's name.
- **Carbon saved this week** — the headline number, shown in kilograms, with a circular progress ring tracking the week against a weekly goal. It also translates the figure into "trees grown" so the impact feels real.
- **A big "Start a trip" button** — the main call to action, used to begin recording a journey.
- **Three quick stats:**
  - **Day streak** — how many days in a row the person has logged a green trip.
  - **Km green** — the green kilometres travelled this week.
  - **Points** — the running points balance.
- **A "This week" chart** — a simple bar chart showing carbon saved on each day of the week, with the best day highlighted and a count of "green days" out of seven.
- **Recent trips** — the latest journeys, each showing the travel type, distance, date, and carbon saved.
- **A lifetime impact line** at the very bottom, summarising the total carbon saved since joining.

A bar across the bottom of every screen lets people jump between **Home**, **Ranks** (the leaderboard), **Rewards**, and **You** (the profile). The large green **+** button in the middle is a shortcut to start a trip from anywhere.

---

## 5. Recording a trip

This is the heart of the app. When someone is about to travel, they open the trip screen, pick how they're travelling, and let the app track the journey.

![Trip recording screen](screenshots/05-trip.png)

How it works:

1. **A live map** fills the top of the screen and centres on the person's location.
2. **They choose their travel type** from a row of options: Walk, Bike, Bus, Train, Motorcycle, or Car.
3. **They press "Start"** and begin their journey. The map draws their route as they move, and a status badge changes from **READY** to **RECORDING**.
4. **Live figures update as they go** — the time elapsed, distance covered, and an estimated speed.
5. **When they arrive, they press "Finish"** and the trip is saved.

After saving, a celebration message appears confirming how far they travelled, how much carbon they avoided, and how many points they earned — along with one of those friendly comparisons (for example, the number of phone charges that carbon equals).

A couple of sensible rules apply:

- **Very short trips are ignored.** If the recorded distance is tiny, the app politely declines to log it, to avoid clutter and accidental taps.
- **Unusual trips are held for review.** If a journey looks impossible for the chosen travel type (explained in [section 12](#12-keeping-it-honest--fraud-checks)), it's accepted but marked as pending and earns no points until checked.

---

## 6. How carbon savings and points are worked out

This section explains the maths behind the app in everyday terms. No technical knowledge needed.

### Step 1 — How much pollution each travel type makes

Every way of travelling produces a certain amount of carbon pollution for each kilometre. The app uses these standard figures (in kilograms of carbon per kilometre):

| Travel type | Carbon per kilometre |
|---|---|
| Car | 0.192 |
| Bus | 0.105 |
| Motorcycle | 0.103 |
| Train | 0.041 |
| Bicycle | 0 |
| Walking | 0 |

Cycling and walking produce no travel carbon at all, which is why they save the most.

### Step 2 — How much carbon was saved

The app compares the chosen travel type against the person's **baseline** (their usual car or motorcycle). The saving is the difference, multiplied by the distance:

> **Carbon saved = (pollution of your usual ride − pollution of how you actually travelled) × distance**

**Example:** Someone whose baseline is a car takes the train for 10 km.
- Driving 10 km by car would have produced 1.92 kg of carbon.
- Taking the train for 10 km produced 0.41 kg.
- So they **saved 1.92 − 0.41 = 1.51 kg of carbon.**

If a journey wouldn't actually save anything, the app simply records zero rather than a negative number.

### Step 3 — Turning savings into points

Points are awarded in proportion to carbon saved:

> **Points = carbon saved (in kg) × 100**

So saving 1.51 kg earns about 151 points. This keeps the reward directly tied to the real environmental benefit.

### Friendly comparisons

To make the numbers meaningful, the app translates carbon savings into relatable images:

- Small amounts are shown as a number of **phone charges**.
- Larger amounts are shown as **"tree-months"** — how long a tree would take to absorb the same carbon.
- The dashboard also shows a "trees grown" figure based on what a tree absorbs in a year.

---

## 7. The leaderboard

The leaderboard turns saving carbon into a friendly competition.

![Leaderboard](screenshots/02-leaderboard.png)

Features:

- **A podium** showing the top three savers, with first place raised in the middle and medal badges for 1st, 2nd, and 3rd.
- **A ranked list** below the podium for everyone else, with each person's avatar, name, and total carbon saved.
- **Your own position is highlighted** so you can always spot yourself, even far down the list. If you're outside the visible top group, your rank is pinned separately so it's never hidden.
- **Two views** you can switch between:
  - **Weekly** — the best savers this week, which resets each week to give everyone a fresh chance.
  - **All-time** — the biggest savers since they joined.
- A short encouraging message at the top tells you your current rank ("You're #5 — keep it green").

The leaderboard ranks people by **carbon saved**, keeping the focus on real environmental impact rather than just app activity.

---

## 8. Rewards and vouchers

Points aren't just for show — they buy real things.

![Rewards](screenshots/03-rewards.png)

The rewards page shows:

- **Your points balance** at the top, with a progress bar showing how far you are from the next "tier" milestone — a gentle nudge to keep earning.
- **A featured reward** highlighted at the top of the list.
- **A grid of rewards**, each showing the partner brand, what it is, and how many points it costs. Examples include a free coffee, transit credit, a market voucher, a bike tune-up, a botanic garden pass, or planting a real tree.

**Redeeming a reward:**

1. You tap a reward you can afford. Rewards you don't yet have enough points for are shown but can't be selected.
2. A confirmation appears, telling you how many points it will cost.
3. When you confirm, the points are deducted and you receive a **unique voucher code** to use with the partner.
4. A celebration message shows your new voucher code.

Rewards that are out of stock or switched off by the team don't appear, so people only ever see what they can actually claim.

---

## 9. Your profile page

The profile page ("You") is a personal summary and settings hub.

![Profile page](screenshots/04-profile.png)

It includes:

- **Your identity card** — avatar, username, and points balance, with three headline stats: total carbon saved, the equivalent number of trees, and your number of green trips.
- **A lifetime impact line** that puts your total savings into a relatable comparison (for example, "like charging 7,815 phones").
- **My vouchers** — every reward you've claimed, with its code and whether it's still valid or already used. A **Copy** button puts the code on your clipboard so it's easy to use.
- **Quick settings and figures:**
  - A **dark mode** switch.
  - Your **followers and following** counts.
  - Your **total points spent**.
- **Account actions:**
  - **Export my data** — download a copy of your own information.
  - **Sign out.**
  - **Delete account** — permanently remove your account and data.
- The date you joined is shown at the bottom.

---

## 10. Streaks and motivation

To encourage a daily habit, the app keeps a **streak** — the number of days in a row you've logged a green trip.

- Log a trip on consecutive days and your streak grows.
- Log more than one trip in a single day and the streak still counts that day once.
- Miss a day, and the streak resets back to one.

The current streak is shown prominently on the dashboard with a flame icon, giving people a reason to keep coming back.

---

## 11. Social features

GreenGo is built to be shared, not done alone.

- **Followers and following** — people can follow friends and be followed back, building a small community. These counts appear on the profile page.
- **Activity feed** — green trips, streak milestones, and reward redemptions are recorded as activity that friends can see.
- **Kudos** — friends can give a "kudos" reaction to each other's activity, a simple way to cheer each other on. Tapping again removes it, so it works like a toggle.
- **Shareable trip cards** — any trip can be opened as a clean, attractive summary card showing the carbon saved, distance, and points earned. These cards are designed to be shared outside the app to inspire others, and they invite the viewer to open or join the app.

---

## 12. Keeping it honest — fraud checks

Because points lead to real rewards, the app includes simple checks to keep things fair.

- **Speed sanity check.** For every recorded trip, the app works out the average speed and compares it to what's realistic for the chosen travel type. For example, a "walk" can't be logged at 60 km/h. Each travel type has a sensible top speed:

  | Travel type | Maximum believable speed |
  |---|---|
  | Walking | 12 km/h |
  | Bicycle | 45 km/h |
  | Bus | 120 km/h |
  | Motorcycle | 160 km/h |
  | Car | 200 km/h |
  | Train | 350 km/h |

- **Trips that fail the check are flagged.** A flagged trip is saved but marked as pending review, and **no points are awarded** for it unless and until it's approved. The person is told their trip "looked unusual and is pending review."
- **Distance limits.** Trips that are far too long to be believable, or too short to be meaningful, are rejected outright.

This keeps the leaderboard and rewards fair without getting in the way of honest users.

---

## 13. Guest mode

People can explore the app before signing up.

- Opening the app without an account shows a **preview of the dashboard** with sample figures.
- A clear banner explains, *"You're browsing as a guest,"* and invites them to sign up to log trips, earn points, and redeem rewards.
- A **Log in** button is always visible.

This lets newcomers see what the app offers with no commitment, lowering the barrier to joining.

---

## 14. Light and dark mode

The app supports both a light theme and a dark theme.

- A **dark mode** switch on the profile page lets each person choose their preferred look.
- The choice is remembered for next time.

This makes the app comfortable to use in bright daylight or at night.

---

## 15. Privacy and account control

GreenGo gives people control over their own information.

- **Export my data** lets anyone download a full copy of their profile, trips, and reward history.
- **Delete account** permanently removes the account and all associated data, with a confirmation step to prevent accidents.
- **Sign out** ends the session on the device.

---

## 16. Admin tools

The team running GreenGo has a private admin area, available only to authorised staff. Anyone else who tries to open it is told they don't have access.

In the admin area, staff can:

- **Add new rewards** — set the name, the partner brand, the points cost, and paste in a batch of voucher codes (the stock count fills in automatically from the number of codes provided).
- **See all existing rewards** at a glance, with their points cost and remaining stock.
- **Show or hide a reward** — switch any reward between **Active** (visible to members) and **Hidden** (kept off the rewards page) without deleting it.

This lets the team manage what's on offer and keep the rewards catalogue fresh.

---

## In summary

GreenGo brings together everything needed to make greener travel a habit:

- **Easy trip recording** with a live map.
- **Real, science-based carbon savings** measured against each person's usual ride.
- **Points, streaks, and a leaderboard** to keep it fun and competitive.
- **Real-world rewards** worth earning.
- **Social features** to share the journey with friends.
- **Fairness checks** to keep the competition honest.
- **Full control** over your own data.

The result is an app that makes doing the right thing for the planet feel genuinely rewarding.
