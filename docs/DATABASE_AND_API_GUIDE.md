# Turfigo: database, API and structure (plain-language guide)

## The big picture

Turfigo has **three apps** (what people see) and **one backend** (where data lives).

| App | Who uses it | Address (Vercel project) |
|---|---|---|
| Player app | People booking turfs | `turfigo-app-customer` → `/explore` |
| Owner app | Turf owners | `turfigo-sports-community-app` → `/` (owners join at `/join/<code>`) |
| Master console | You and your staff | `turfigo-master` → `/master` |

The backend is **Supabase** (project `turfigo`). It gives you four things in one place:

1. **Database**: tables, like Excel sheets that can't be corrupted by typos.
2. **Auth**: logins and passwords (`auth.users`). You never store passwords yourself.
3. **API**: Supabase automatically makes every table and database function callable from the apps. Nothing to build.
4. **Edge functions**: small server programs for jobs that need secrets (creating accounts, sending SMS, payments later).

The apps never talk to the database directly. They call the Supabase API with a **public key** (it's safe to be public) and a **login token**. The database then decides what that person may see or change. That decision system is called **RLS (Row Level Security)**.

## The tables (Supabase dashboard → Table Editor)

| Table | One row is… | Notes |
|---|---|---|
| `turfs` | one listed turf | Owner, address, status (`pending / approved / rejected / inactive`), plan, commission. Public sees only `approved`. |
| `courts` | one court inside a turf | Sport, off-peak and peak price. Belongs to a turf (`turf_id`). |
| `platform_bookings` | one customer booking | Code like `TF-ABC123`, amount, advance paid, status. |
| `booking_slots` | one booked hour | Stops two people booking the same hour. |
| `slot_blocks` | one hour an owner blocked | Maintenance, offline bookings. |
| `customer_profiles` | one player | Phone and name. |
| `plans` | one subscription plan | Starter / Pro / Enterprise with commission rates. |
| `invoices` | one monthly bill to an owner | Subscription + commission. |
| `payouts` | one payment to an owner | |
| `master_users` | one staff member of yours | Roles: owner, finance, support, onboarding. |
| `activity_log` | one audit entry | Every Master action is recorded. |
| `owner_profiles` | one turf-owner account | **New.** Status `pending / approved / rejected / suspended`. |
| `owner_invites` | one invite link | **New.** Only a hash of the code is stored. |

**Who is who:** `auth.users` is the login list. A login becomes a *player*, *owner* or *master* by a tag (`app_metadata.kind`) that only the server can set. Master staff are listed in `master_users`; owners in `owner_profiles`.

## The rules (RLS), in one sentence each

- Anyone can see **approved** turfs and their courts.
- A **player** sees only their own bookings.
- An **owner** sees only their own turfs, bookings, invoices and payouts, **and only while approved**.
- **Master staff** see everything, limited by role (finance handles money, support activates/deactivates turfs, onboarding approves).
- Nobody writes bookings directly; they go through functions that check availability and prices on the server.

## The API: database functions the apps call

| Function | Who | Does |
|---|---|---|
| `create_booking`, `cancel_booking` | player | Books or cancels; calculates amount and refund on the server. |
| `taken_range` | everyone | Which hours are already taken. |
| `submit_turf` | owner / public form | Adds a turf as `pending`. |
| `sync_owner_location`, `set_owner_blocks`, `mark_imported` | owner | Keeps the owner app and the platform in step. |
| `turf_status_by_phone` | public | "Is my application approved?" |
| `create_owner_invite`, `revoke_owner_invite`, `decide_owner` | Master (owner / onboarding roles) | Invite links and approve / reject / suspend owners. |
| `consume_owner_invite`, `release_owner_invite` | server only | Used by the signup function; **not** callable from a browser. |

## Edge functions (Supabase → Edge Functions)

| Function | Purpose |
|---|---|
| `player-login` | Player phone + OTP login (currently the **demo OTP 123456**; replace with real SMS). |
| `master-admin` | Master team management: add staff, reset passwords. |
| `owner-signup` | Owner onboarding from an invite link; creates the account as `pending`. |

## Owner onboarding flow

1. Master → **Owners → New invite** → copy the link (shown once).
2. Owner opens `…/join/<code>` → fills the form → `owner-signup` checks the code, uses it up (one-time links can't be reused), creates the login as **pending**.
3. Owner signs in → sees "Application under review". The database also blocks all their data until approved.
4. Master → **Owners → Approve** (or Reject / Suspend with a reason). Everything is logged in Activity.
5. Owner signs in → owner app opens. They add their turf inside the app; that turf is approved separately in Master → Turfs before it goes public.

## Where to look in the dashboard

- **Table Editor**: browse the data (look, don't edit directly; use the apps).
- **Authentication → Users**: logins. Never create owners here; use invite links.
- **SQL Editor**: run queries. Read-only `select` is safe. Be careful with `update` / `delete`.
- **Edge Functions → Logs**: when a signup or login fails, the reason is here.
- **Advisors**: security and performance warnings. Check after every database change.
- **Database → Migrations**: the history of changes (files in `supabase/migrations/`).

## Rules of thumb

- Change the database only through numbered migration files in `supabase/migrations/`, then push to Git. Never edit tables by hand in production.
- Secrets (payment, SMS, email keys) live only in Supabase **Edge Function secrets**. Never in code or `VITE_*` variables.
- The public key in the apps is meant to be public. The **service role key** is not; it must never appear in any app.
- Test on a separate staging Supabase project before changing production once you have real owners.
