# RIJAL AL FAJR BANGLADESH — STATUS

Last updated: 2026-11-30 (Asia/Dhaka)
Scope this round: **FRONTEND ONLY** — Reduan, 2026-11-30 02:19 +06:
"শুধু ফ্রন্টএন্ড কর" (frontend only for now).

## Done (this round)

- [x] Project scaffolded at `~/workspace/github-projects/rijal-al-fajr-bangladesh/`
      (React 19 + Vite + TypeScript + Tailwind 4, copied toolchain pattern
      from Amar Masjid; base `/rijal-al-fajr-bangladesh/`; NO mosque data copied)
- [x] Design system: Emerald #064E3B / #059669, Gold #D4AF37, Cream #F8F5ED,
      Midnight #071D29; Hind Siliguri + Noto Sans Bengali + Inter/Plus Jakarta Sans;
      BN primary, EN secondary; light/dark mode; mobile-first; max 1440px
- [x] Approved logo + cover copied into `public/` (not regenerated)
- [x] Splash screen ~1.5s + welcome popup (exact Bengali text, prompt §08),
      dismissal remembered in localStorage
- [x] Landing page: header (BN/EN + dark switch, Login/Register), hero with
      live prayer countdown, About (no unverified history / no affiliation claim),
      live stats showing ONLY demo-labelled zeros, How It Works (6 steps),
      3 category cards (7–12 / 13–17 / 18+), Islamic inspiration with verified
      refs only (Quran 17:78, Sahih Muslim 725a, Sahih Muslim 656a, al-Bardayn),
      FAQ accordion, footer "Developed by Reduan Hossain"
- [x] Prayer times live via Aladhan API (free, no key), default Kishoreganj,
      Hanafi Asr (school=1), method configurable; Fajr/Sunrise/Dhuhr/Asr/Maghrib/
      Isha + current/next + countdown + Gregorian/Hijri; all 64 districts;
      cached-timetable fallback with date + warning; dynamic prayer-period themes
- [x] Registration form (prompt §11 fields) with demo-only RAF-BD-000001-style
      ID, guardian consent for children/teenagers, one demo profile per browser
- [x] Dashboard (demo, localStorage only): 5-prayer checklist, points engine
      Fajr 20 / others 10 / bonus 10 / max 70, 40-day calendar, badges,
      last-7-days SVG bar chart, mobile bottom nav
- [x] Guardian + Admin pages as UI shells, demo data clearly labelled,
      no real participant data, no public rankings of children
- [x] PWA manifest + icons (reused logo); service worker caches ONLY the public
      app shell + public Aladhan schedules — never sensitive data; offline
      submissions are NOT claimed as saved
- [x] Firebase placeholder: `src/lib/firebase.ts` reads `VITE_FIREBASE_*` env
      vars only, disables auth when absent; `.env.example` lists the vars
      (all blank, nothing invented)
- [x] Local production build — see "Build" below

## Out of scope this round (explicitly NOT done)

- [ ] Apps Script backend draft — NOT created (scope change 2026-11-30 02:19)
- [ ] Google Drive folder / Google Sheets database — NOT created
- [ ] Firebase project / Google Sign-In setup — NOT done
- [ ] GitHub repo / GitHub Pages publish/deploy — NOT done
- [ ] Live website verification — no live URL exists yet (not deployed)

These belong to a future round, only when Reduan asks for them. The frontend
is written so the backend can slot in later (`VITE_API_URL` + `VITE_FIREBASE_*`).

## Blockers / things Reduan must do himself (future rounds)

- Firebase project creation + authorized domains + env vars (he supplies values)
- Apps Script deployment (Google authorization only he can do) + `VITE_API_URL`
- Admin password of his own choosing
- GitHub repo creation + Pages enablement (browser, signed in as reduanworksite)
- Claim the Facebook username @RijalAlFajrBD himself (needs password re-entry)

## Build

Run: `npm install && npm run build` — result recorded after the build below.

**Build result (2026-11-30 ~02:2x +06): PASS.**
- `npm install`: 44 packages added, no errors.
- `npm run build` (`tsc -b && vite build`): clean after one fix — an unused
  `hash` variable in `src/App.tsx` (TS6133), fixed by using only the setter.
- Output: `dist/index.html` 2.15 kB, `dist/assets/index-*.css` 43.08 kB,
  `dist/assets/index-*.js` 334.68 kB (gzip 98.92 kB); logo/cover/manifest/sw.js
  all emitted under `dist/`.
- Local preview verified: `vite preview` served `/rijal-al-fajr-bangladesh/`
  with HTTP 200 for index, logo.png and manifest.webmanifest (preview server
  stopped afterwards).
- Aladhan API live response could NOT be verified from this VM: direct curl
  returned empty and the text-fetch route returned HTTP 403. The app handles
  this: on API failure it shows the last fetched timetable with its date +
  warning, and never hardcodes production times. Live API behaviour should be
  re-checked in a real browser once the site is deployed.
- No live website exists yet (not deployed — out of scope this round).
