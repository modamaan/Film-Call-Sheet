# Slate — Tiny Film Call Sheet App

A mobile-first, zero-login film production call sheet builder built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**.

## Features

- **Shoot Day Header:** Edit production title, shoot date, location, and general crew call time.
- **Scenes & Cast:** Add, edit, and remove scenes (`scene #`, `description`, `time`) and cast (`name`, `character`, `call time`).
- **Chronological Call Sheet View:** Automatically merges general crew call, cast calls, and scenes into a single time-ordered schedule designed for quick scanning on a phone on set.
- **Zero-Login Persistence & Sharing:**
  - Auto-saves in `localStorage` (`crav-callsheet-v1`).
  - **Share Link** encodes the sheet in the URL hash (`#s=...`) so anyone can open it on their phone without signing in.
- **Print / Save PDF:** Clean `@media print` styling hides editing controls and prints a crisp call sheet.
- **Paste List Helper (`POST /api/parse-sheet`):** Paste plain-text scene/cast notes from email or WhatsApp to populate the sheet. Uses a deterministic parser (`src/lib/parser.ts`) out of the box, and automatically upgrades to **Google Gemini (`gemini-2.5-flash`)** if `GEMINI_API_KEY` is set in `.env.local`.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
npm test       # Run Vitest unit tests (schedule sorting, URL hash round-trip, text parser)
npm run lint   # Run ESLint
npm run build  # Production Next.js build
```

## Project Structure

- `src/types/call-sheet.ts` — Core TypeScript interfaces (`ShootDay`, `SceneItem`, `CastMember`, `CallSheetData`, `TimelineItem`)
- `src/lib/schedule.ts` — Chronological timeline builder (`buildTimeline`), formatting, and URL hash encode/decode
- `src/lib/parser.ts` — Plain-text call sheet parser (`parseCallSheetText`)
- `src/lib/__tests__/` — Vitest unit tests
- `src/app/api/parse-sheet/route.ts` — Next.js Route Handler for the paste importer
- `src/components/CallSheetApp.tsx` — Client state shell, `localStorage` sync, mobile tab switcher, Share & Print actions
- `src/components/CallSheetEditor.tsx` — Shoot day, scene, and cast editor forms
- `src/components/CallSheetPreview.tsx` — Mobile-first, print-ready call sheet view
- `src/components/PasteImportModal.tsx` — Dialog for importing plain-text lists

## Deploying

Push to GitHub and import into [Vercel](https://vercel.com) (zero environment variables required; optionally set `GEMINI_API_KEY` for Gemini AI text parsing).
