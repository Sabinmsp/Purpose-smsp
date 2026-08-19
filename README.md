# Purpose / Sabin-Game

A real-life pixel RPG where real-world actions become missions and progress toward personal goals.

## Current MVP

- iPhone-style web app
- Pixel rooms: Home, University, Gym, Pizza Shop
- Supabase Auth (email/password or magic link)
- Persistent life profile, goals, missions, XP, and daily history
- HOME / MISSIONS / LIFE navigation
- Completing a mission saves to Postgres and cannot award XP twice

## Tech stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Phaser 3
- Supabase (Postgres + Auth)
- Vercel-ready env vars

## Setup

```bash
npm install
cp .env.example .env.local
```

Fill `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

In the Supabase SQL editor, run:

```text
supabase/schema.sql
```

Then:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) or [http://localhost:3001](http://localhost:3001).

## Environment variables (local + Vercel)

Add both of these in Vercel → Project → Settings → Environment Variables:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL from Supabase → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `anon` `public` key from the same page |

Also in Supabase → Authentication → URL configuration:

- Site URL: your Vercel domain, e.g. `https://your-app.vercel.app`
- Redirect URLs:
  - `http://localhost:3000/auth/callback`
  - `http://localhost:3001/auth/callback`
  - `https://your-app.vercel.app/auth/callback`

## Database tables

Created by `supabase/schema.sql`:

- **profiles** — user id, name, XP, coins, streak, last active date
- **life_profiles** — current situation, destination, purpose
- **goals** — Career / Financial / Physical / Mind targets
- **missions** — today’s main + side missions, status, XP, completed_at
- **daily_progress** — per-day XP and missions completed / total

All tables have Row Level Security. A user can only read and write their own rows.

`complete_mission(uuid)` is a Postgres function. It marks a mission complete, adds XP, updates daily progress, and no-ops if that mission was already completed.

## Test the full flow

Local:

1. Run `supabase/schema.sql` once.
2. Start the app with `.env.local` set.
3. Create an account (email/password or magic link).
4. Fill Current / Destination / Why / 90-day targets.
5. Open **MISSIONS**, start the main mission, complete it.
6. Confirm XP increases.
7. Refresh the browser. Progress should stay.
8. Complete a side mission. Completing it again must not add XP.

Production:

1. Add the two env vars in Vercel and redeploy.
2. Repeat the same sign-in → onboard → complete → refresh checks on the live URL.

Do not paste demo life text into a real production account. Onboarding is the source of truth.

## Project structure

```text
src/
  app/
  components/
  lib/supabase/
  lib/purpose.ts
  types/
supabase/schema.sql
```
