# Turfigo Platform: Master Login · Customer App · Turf App

Three apps, one database.

```
                    ┌──────────────────────────────┐
   /master  ───────▶│                              │◀─────── /explore  (players)
   Sasi + staff     │   Platform store / Supabase  │         find turfs near you, book
   approve, finance │   turfs · invoices · bookings│
   team, activity   │   payouts · staff · audit log│◀─────── /partner  (turf owners apply)
                    │                              │
   /  (owner login) │                              │
   Turf app ───────▶│                              │
   calendar, staff  └──────────────────────────────┘
```

| Surface | URL | Who | What |
|---|---|---|---|
| **Master console** | `/master` (`/superadmin` redirects) | Sasi (Owner) + internal staff | Approve/reject turfs, activate/deactivate, edit, subscriptions paid/unpaid, payouts, commission, team, audit log |
| **Customer app** | `/explore` | Players | Turfs near me, date + sport filters, slot picker, OTP sign-in, pay, ticket, my bookings, cancel + refund |
| **Partner application** | `/partner` | Turf owners | "List your turf" form → lands in Master as *Pending* |
| **Turf app** | `/` | Turf owners / managers / staff | Existing dashboard. Now shows listing status and receives player bookings |
| Public booking link | `/book/...` | Walk-in / WhatsApp customers | Unchanged (the owner's own link) |

Each surface installs as its own app (separate manifest): players get "Turfigo", you get "Turfigo Master", owners get "Turfigo Partner".

## How the pieces are connected

| Event | Effect everywhere |
|---|---|
| Owner submits `/partner` form, or adds a ground in the Turf app | Turf is **Pending** → appears in Master → Turfs (badge on the tab) |
| You **Approve** | Turf appears in the customer app; owner's dashboard shows "live" |
| You **Deactivate** (with a reason) | Disappears from the customer app at once; deep links show "not available"; owner sees the reason. Existing bookings stay |
| Player books | Slot becomes *Taken* for everyone; booking shows in Master → Bookings and on the owner's calendar (advance + balance at venue); commission is calculated |
| Turf sells a slot itself (counter/phone) | Blocked in the customer app |
| Player or owner cancels | Slot is freed on both sides; ≥ 4 h ahead refunds the online amount |
| You record a subscription payment | Invoice → Paid; turf's payment badge updates |
| **Deactivate overdue > 7 days** | Turfs with an invoice 7+ days past due are paused in one click |
| You **Settle** a payout | Owed amount to that turf resets; UTR logged |

Money model (default): players pay online to Turfigo → you keep the commission → settle the rest to the turf. Pay-at-venue balances never touch you.
Plans (editable in the `plans` table, defaults in `platform/plans.ts`): Starter ₹0 · 12 % · Pro ₹1,999/mo · 6 % · Enterprise ₹4,999/mo · 3 %.

## Master roles

| Role | Can |
|---|---|
| **Owner** (Sasi) | Everything incl. Team, money, resetting passwords |
| Finance | Overview, Finance (record payments/payouts), Bookings view |
| Support | Overview, Turfs (activate/deactivate), Bookings (cancel) |
| Onboarding | Overview, Turfs (approve/reject/edit) |

Every action is written to **Activity** (who, what, when).

## Backend: Supabase (live)

Project `turfigo` (ref `oalsjlwtqddppvfijrse`, ap-south-1). Everything is stored in Postgres with Row Level Security; the browser only ever holds the public anon key.

| Piece | Where |
|---|---|
| Schema, RLS, triggers | `supabase/migrations/001_platform.sql` |
| Booking / cancel / refund / apply-as-partner RPCs | `002_platform_functions.sql` |
| Hardening (search_path, index) | `003_hardening.sql` |
| Player OTP sign-in (demo OTP) | `supabase/functions/player-login` |
| Master team add / password reset (owner only) | `supabase/functions/master-admin` |
| Client | `src/app/platform/db.ts` (client) and `store.ts` (hydrate, realtime, write-through) |

Rules enforced **in the database**, not the browser: no double booking (`unique(court_id,date,hour)`), max 4 hours per booking, ₹200 advance per slot, refund only if cancelled 4 h+ before start, commission = amount × turf rate, and what each Master role may change on a turf. Roles come from `app_metadata.kind` (`master` / `owner` / `player`), which users cannot edit.

Env vars (optional, defaults point at the project): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.

## Logins

| | Login |
|---|---|
| Master owner | `sasi@sasiux.com` (password given to you separately; change it after first sign-in) |
| Staff | Add from Master, Team (owner only, min 10 characters) |
| Player | any 10-digit number + demo OTP `123456` |
| Turf owner | the turf app's own login |

## What is real and what is still demo

| Area | Status |
|---|---|
| Data, auth, roles, bookings, refunds, audit log | Real (Supabase) |
| Realtime | Turfs, bookings and invoices update live for Master/owners; players refresh on a 30 s poll |
| Player sign-in | **Demo.** Anyone can sign in as any number with OTP `123456`. Connect an SMS provider (Supabase Auth, Phone) and replace `player-login` with `signInWithOtp` before public launch |
| Payments | **Simulated** "Pay" button. Add Razorpay (order + webhook Edge Functions) and confirm bookings from the webhook |
| Rate limiting | None on `submit_turf` / `player-login`. Add Cloudflare/Vercel firewall rules before launch |
| Turf photos | Gradient posters. Add Supabase Storage |
| Coordinates | Captured on `/partner`; owner Add Ground wizard has no location picker yet (Master can edit lat/lng) |

### Go-live checklist
1. Supabase Dashboard, Authentication, Password security: enable **leaked password protection**.
2. Change the Master password; delete or change the demo owner login `admin@gmail.com` (it owns 2 seed turfs).
3. Connect an SMS provider and replace the demo OTP.
4. Integrate Razorpay.
5. Add a custom domain; consider serving `/master` from a private subdomain.
6. Redeploy: `npx vercel --prod`.

## Run it

```bash
npm install
npm run dev
npm run build && npm run preview
```


## Files

```
src/app/platform/    types · plans · db · store (Supabase sync) · utils
src/app/master/      MasterApp (login + shell) · Overview · Turfs · Finance · Bookings · Team · Activity
src/app/customer/    CustomerApp · Home · Turf (slot picker + checkout) · Account · Auth · Ticket · PartnerApply
src/app/components/common/PlatformBridge.tsx    turf app ⇄ platform sync
src/app/components/common/ListingStatusBanner.tsx
supabase/migrations/    001 schema · 002 functions · 003 hardening
supabase/functions/     player-login · master-admin
```

The earlier `/superadmin` screens were replaced by the Master console; `/superadmin` now redirects to `/master`.

**Store apps:** `capacitor.config.json` still opens `/` (the turf app). A player-only Play Store / App Store build would start at `/explore`. That start path is not configured yet.

## Player app design (from the Figma "Turfigo - Booking App" file)
- Skin lives in `src/app/customer/player.css` and is applied to `<html class="tf-player">` only while a player screen is mounted, so the owner app and Master console keep their own look. Font: Poppins (the Figma file uses Product Sans, which is not freely licensed). Logo: `public/brand/` and `public/icons/player-*.png` (raster cut from Figma; swap in an SVG when you have one).
- Tabs: Home, Bookings, Saved, Profile. Saved turfs are stored on the device (localStorage); a `saved_turfs` table would sync them across devices.
- Sign-in: phone OTP (demo code 123456 until an SMS provider is connected). "Continue with Google" appears only when `VITE_GOOGLE_AUTH=true`; before turning that on, enable the Google provider in Supabase Auth and add a trigger that gives new Google users `app_metadata.kind = 'player'` and a `customer_profiles` row.
- Refund rule is unchanged: full refund of the online amount when cancelled 4 or more hours before the slot.
