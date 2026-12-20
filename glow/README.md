# Glow

A daily glow-up app: pick what you want to work on (skin, hair, body, style, sleep, confidence),
check off a few small habits each day, read tips, and watch your streak grow.

Built with Expo (React Native), so one codebase runs on iPhone, Android and the web.
Everything is saved on the phone. There are no accounts and no server.

## Try it

- **On your phone:** install **Expo Go** from the App Store, run `npm start` on a computer with
  this folder, and scan the QR code.
- **In a browser:** `npm run web`.

## Commands

| What | Command |
|---|---|
| Install | `npm install` |
| Start (phone or simulator) | `npm start` |
| Web | `npm run web` |
| Typecheck | `npm run typecheck` |
| Lint | `npm run lint` |
| Web build for a hosted preview | `npm run preview` (writes `preview/`) |

## Where things are

- `src/app/` — screens. `(tabs)/` is Today, Tips and Progress; `onboarding.tsx` is first-run
  setup; `habits.tsx` is the habit editor; `tip/[id].tsx` is one tip.
- `src/data/` — the content: focus areas, the habit library, the tips. Edit these to change
  what the app says.
- `src/lib/store.tsx` — saved data (habits, daily check-offs). `stats.ts` — streaks and totals.
- `src/lib/theme.ts` — colors, spacing, type. One accent color; keep it that way.
