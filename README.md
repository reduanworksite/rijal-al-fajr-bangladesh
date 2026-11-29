# Rijal Al Fajr Bangladesh — 40 Days Salah Challenge

> **FRONTEND ONLY (this round, 2026-11-30).** Per Reduan's scope decision
> ("শুধু ফ্রন্টএন্ড কর"), this round builds the React+Vite frontend only.
> No Apps Script backend, no Google Drive/Sheets database, no Firebase
> project, and no GitHub publish/deploy were done. See `STATUS.md`.

Premium Islamic lifestyle & prayer-management platform for children,
teenagers and youth in Bangladesh — build the habit of five daily prayers
through a 40-day Salah Challenge.

- **Tagline:** ফজরের আলোয় জেগে উঠুক নতুন প্রজন্ম।
- **Default location:** Kishoreganj, Bangladesh (Asia/Dhaka, Hanafi Asr)
- **Languages:** Bengali (primary) + English
- **Facebook Page:** Rijal Al Fajr bd — https://www.facebook.com/profile.php?id=61597132947924

## Tech stack

React 19 + Vite + TypeScript + Tailwind CSS 4, lucide-react icons,
hash routing (GitHub Pages-compatible), PWA manifest + service worker.
No heavy chart dependency — monthly charts are lightweight SVG bars.

## Run locally

```bash
npm install
npm run dev     # local dev server
npm run build   # production build -> dist/
npm run preview # preview the production build
```

## What works now (frontend, demo mode)

- Splash screen (~1.5s) + welcome popup with the exact Bengali text from
  the master prompt §08, dismissal remembered in localStorage.
- Landing page: hero with live prayer countdown, About (no unverified
  history, no claim of official international affiliation), live stats
  showing **only real/demo-labelled zeros** (nothing fabricated),
  How It Works, 3 age-category cards, Islamic inspiration with verified
  references only (Quran 17:78, Sahih Muslim 725a, Sahih Muslim 656a,
  al-Bardayn — agreed upon), FAQ accordion, footer
  ("Developed by Reduan Hossain").
- Live prayer times via the **Aladhan API** (free, no key):
  `timingsByCity`, default Kishoreganj, Hanafi Asr (school=1), method
  configurable in `src/lib/prayer.ts`. All 64 districts selectable.
  Current/next prayer + countdown, Gregorian + Hijri date, dynamic
  Fajr/Dhuhr/Asr/Maghrib/Isha visual themes. On API failure the last
  fetched timetable is shown with its date + warning — production times
  are never hardcoded.
- Registration form (name, age category, division → district → upazila,
  locality, mosque optional, language, guardian consent) with demo-only
  `RAF-BD-000001`-style ID generated locally.
- Dashboard (demo, localStorage only): daily 5-prayer checklist, points
  engine (Fajr 20 / others 10 / full-day bonus 10 / max 70), 40-day
  calendar, badges, last-7-days SVG bar chart. Points here are a
  client-side demo calculation; production calculation must be server-side.
- Guardian + Admin dashboard pages as clearly-labelled UI shells with
  demo data only — no real participant data, no public rankings of children.
- Light/dark mode, BN/EN switch, mobile-first, max width 1440px.
- PWA: manifest + icons (reused approved logo), service worker caching
  **only** the public app shell and public Aladhan prayer schedules —
  never participant data. Offline submissions are **not** claimed as saved.

## What is NOT done (out of scope this round)

- Firebase project / Google Sign-In — `src/lib/firebase.ts` reads only
  `VITE_FIREBASE_*` env vars and gracefully disables auth when absent.
  No config was invented; see `.env.example`.
- Google Apps Script backend, Google Sheets master database, Google Drive
  folders — intentionally not created in this round.
- GitHub repo / GitHub Pages deploy — not published in this round.

## Project structure

```
src/
  App.tsx                 Hash routing, theme + language, splash/welcome
  components/             ui (Navbar/Footer), Overlays (splash/welcome),
                          PrayerWidgets (countdown + timetable)
  pages/                  Home, Register, Dashboard, Shells (Guardian/Admin)
  lib/                    prayer.ts (Aladhan), firebase.ts (env placeholder),
                          points.ts (demo points engine + localStorage store),
                          i18n.tsx (BN/EN strings)
  data/locations.ts       Bangladesh divisions/districts/upazilas
public/                   logo.png, cover.png (approved branding),
                          manifest.webmanifest, sw.js
```

## Safety & honesty rules baked in

- No invented Quran/Hadith, prices, founders, dates, stats, or
  participant names. No female characters in visuals.
- Children's private prayer records, points and rankings are never
  published or shown publicly.
- No secrets in code. No publishing without Reduan's approval.
