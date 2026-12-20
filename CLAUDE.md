# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository layout

- `glow/` — **Glow**, an Expo (React Native) habit-tracker app for a daily glow-up. Its own
  instructions are in `glow/AGENTS.md` (Expo's guidance) and `glow/README.md`.

## Glow: commands (run inside `glow/`)

- `npm install` — install. Add packages with `npx expo install <pkg>`, never `npm install <pkg>`.
- `npm start` — dev server (Expo Go / simulator); `npm run web` for the browser.
- `npm run typecheck` and `npm run lint` — run both before calling work done.
- `npm run preview` — web export plus `scripts/build-preview.mjs`, which rewrites it into
  `preview/` so it runs from a subfolder (Claude artifact). There are no unit tests yet.

## Glow: architecture

- Expo SDK 58, Expo Router with routes in `src/app/`. Root `_layout.tsx` is a Stack that uses
  `Stack.Protected` on `state.onboarded`: onboarding and the app are never both reachable, and
  finishing onboarding swaps them (no manual navigation).
- Tabs: `src/components/app-tabs.tsx` uses `NativeTabs` on iOS/Android; `app-tabs.web.tsx`
  draws its own bottom bar for the web.
- State: `src/lib/store.tsx` is one React context persisted to AsyncStorage under `glow:v1`.
  The log is `Record<"YYYY-MM-DD", habitId[]>` in local time (`src/lib/dates.ts`). Changing the
  saved shape needs a migration, or existing users lose their data.
- Streaks (`src/lib/stats.ts`): a day counts once at least half of the current habits are done;
  an unfinished today doesn't break the streak.
- Content lives in `src/data/` (areas, habit library, tips). Tips link to habits by `habitId`.
- Icons: `src/components/icon.tsx` maps meaning to SF Symbols (iOS) and Material Symbols
  (Android/web); the `satisfies` clause type-checks both names.
- Design rules are written at the top of `src/lib/theme.ts` (one accent, warm greys only,
  fixed radius scale, 4-point spacing).
- `app.json` sets `asyncRoutes.web: false` so the web build is one bundle; the preview script
  depends on that.

## Working branch

Development happens on `claude/stoic-edison-emjle6`.
