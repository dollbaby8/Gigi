# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository layout

- `video/` — a Remotion project (React + TypeScript) that renders short explainer videos. This is currently the only code in the repo.

All commands below run from `video/`.

## Commands

```bash
npm install                 # install dependencies
npm run dev                 # open Remotion Studio (live preview, editable timeline)
npm run lint                # eslint src && tsc (type-check, no emit)
npx remotion compositions   # list composition IDs and their durations
npx remotion render KnowYourRights out/know-your-rights.mp4   # render the main video
npx remotion render KnowYourRights out/frames --frames=60,250 --image-format=png  # render individual frames for a visual check
```

Add Remotion packages with `npx remotion add <pkg>` so the version matches the installed `remotion` core.

## Architecture

The entry point is `src/index.ts`, which registers `RemotionRoot` from `src/Root.tsx`.

`Root.tsx` registers the main composition `KnowYourRights` (1920x1080, 30 fps, 495 frames) plus each scene and the `Title` element as standalone compositions in `Scenes` and `Elements` folders. Registering the same exported component in both places is what makes the scene "connected": double-clicking it in Studio opens its own timeline.

`src/KnowYourRights.tsx` is a `TransitionSeries` of four scenes joined by 15-frame fades. Scene durations are written as `N * fps` so they survive a frame-rate change. The composition's total duration in `Root.tsx` is the sum of the scene durations minus the overlap of the transitions, so update it when you change either.

Scenes (`TitleScene`, `BulletScene`, `DeadlineScene`) are created with `Interactive.create({layout: 'absolute-fill'})`. Their background, alignment and padding come from the `style` prop on each instance in the parent; the managed root is a flex container, so every instance sets `flexDirection: "column"`. Text content and accent colour are schema props so Studio can edit them per instance.

`src/Title.tsx` is the shared text element (`layout: 'none'`). All animation is written as inline `interpolate(frame, ...)` calls in the `style` of each element, which is what keeps keyframes editable in Studio. Do not hoist them into variables.

## Fonts

Inter is loaded from local files in `public/fonts/` through `@remotion/fonts` (see `src/fonts.ts`), not from Google Fonts. The headless render browser in some environments does not trust the HTTPS proxy's certificate, so remote font fetches time out there. Keep fonts local.

## Working Branch

Development happens on `claude/vigilant-thompson-t2rcbh`. Commit and push work to that branch.
