# Turfigo as a mobile app

Turfigo ships as one codebase that behaves as an installable app on phones, a
tablet-friendly app on iPad/Android tablets, and a full dashboard on desktop.

## What makes it feel native

| Area | Behaviour |
|---|---|
| Install | Web App Manifest + service worker. Android/desktop Chrome shows an in-app "Install app" banner; iOS shows Add-to-Home-Screen steps. Launches full-screen (standalone), no browser bars. |
| Offline | App shell and assets are cached; an "You're offline" banner appears and saved data keeps working. |
| Navigation | Bottom tab bar on phones/tablets (sidebar on desktop). Super Admin: Home, Owners, Revenue, Support, More. Owner: Dashboard, Bookings, Customers, Finance, Menu. |
| Back button | Every screen change is a history entry, so Android Back / iOS swipe-back goes to the previous screen instead of closing the app. |
| Sheets | Dialogs become bottom sheets with a grab handle on phones; "More" and Search are native-style sheets. |
| Gestures | Pull-to-refresh on every screen; scroll resets to top on screen change; light haptics on tab taps (Android). |
| Display | `100dvh` layout, notch/home-indicator safe areas, 16px inputs (no iOS zoom), 40px+ touch targets, no text-selection on UI chrome. |
| Speed | Route-level code splitting: Super Admin and public booking pages load only when opened (main bundle ~200 KB gzip). |

## Run

    npm install
    npm run dev          # http://localhost:3000
    npm run build && npm run preview

The service worker only registers in the production build (`preview` or a deployed site).

## Install as an app (no app store)

Deploy the `dist/` folder over HTTPS (a `vercel.json` with SPA rewrites and correct
service-worker headers is included), then open the URL on a phone:

- Android (Chrome): tap **Install app** in the banner, or menu, Install app.
- iPhone/iPad (Safari): Share, **Add to Home Screen**.

Super Admin lives at `/superadmin` (demo login `superadmin@turfigo.com` / `SuperAdmin@2025`);
the install menu also offers an "Admin" shortcut.

## Ship to Google Play and the App Store (Capacitor)

`capacitor.config.json` is already set up (`com.turfigo.app`, web dir `dist`).
Change the `appId` to your own reverse-domain id before publishing.

    npm i @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios @capacitor/splash-screen @capacitor/status-bar
    npx cap add android
    npx cap add ios            # macOS + Xcode required
    npm run mobile:android     # builds, syncs and opens Android Studio
    npm run mobile:ios         # builds, syncs and opens Xcode

Then use Android Studio / Xcode to set icons and splash (source artwork is in
`public/icons/`), sign, and upload. Apple requires a paid developer account and
Google Play a one-time developer fee.

## Before production

- Replace the mock/localStorage login for Super Admin with real auth (Supabase) and
  server-side role checks. The current demo credentials are client-side only.
- Update the service-worker `VERSION` in `public/sw.js` only if you change caching
  rules; hashed build files update automatically and users get an "Update" prompt.
- Add push notifications (FCM/APNs via Capacitor Push Notifications) for booking alerts.
