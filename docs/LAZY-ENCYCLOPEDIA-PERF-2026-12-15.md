# Lane 30 — Lazy encyclopedia perf (2026-12-15)

> SUPERSEDED (avatar leg, fix-forward 2026-12-15): `public/star/*.webp` never reached the repo (binary cannot ride the text push route); avatar now ships as a lazy base64 chunk via `useStarAvatar()`. See docs/PREVIEW-GATE-PREP-2026-12-15-FIX-FORWARD.md.

Base `e557854`. Local only, never pushed from lane.

## Problem

Worlds/screens were already lazy (Lane L), but the precached entry
was still ~4.5 MB. Two static entry chains pulled the 2,784-record
encyclopedia index in:

1. `app-core → app-star → star-context / star-local / worker-runtime
   / star-missions → knowledge-layer / command-console /
   mission-executors → encyclopedia-data (ENCYCLOPEDIA_INDEX)`
2. `app-core → app-search-state → global-search →
   encyclopedia-data (ENCYCLOPEDIA_INDEX)`

Plus the STAR avatar shipped as ~193 KB base64 inside entry
(`src/star-avatar-data.ts`, imported by the always-mounted orb),
and `recharts` sat in dependencies with zero imports anywhere.

## Changes

- **STAR send async seam** (`src/app-star.ts`): crypto-route/GPS
  fast paths stay synchronous; heavy send modules (star-context,
  star-local, worker-runtime, worker-tasks, star-tasks,
  star-missions, star-registry, principal-assignments, missions)
  load via dynamic `import()` on first send as lazy `world-*`
  chunks (runtime-cached after first visit). Same order/replies/
  records. Chunk-load failure (offline, never visited) gets an
  honest error reply — nothing acted on.
- **Deep-search async seam** (`src/app-search-state.ts`,
  `src/app-search-field.tsx`): `global-search` loads on first
  non-empty query. Field shows `LOADING WORLD RECORDS…` (smoke
  settle text) and an honest load-failed state; never `NO_DATA`
  for records not yet searched, indexed counts only from the
  loaded module.
- **Avatar extraction** (`scripts/generate-star-avatar-data.mjs`,
  `src/star-avatar-data.ts`, `public/star/*.webp`,
  `vite.config.ts`): portrait + 3 expressions decoded to
  `public/star/` assets (144,446 B total); generated module
  carries URLs only (617 B). Service worker runtime-caches
  `/star/*.webp` CacheFirst (`mti6-star-assets`) after first view;
  webp is outside the precache glob, so install weight drops.
  Canonical source `js/data/star-avatar.js` unchanged.
- **Globe overlay + popout seams** (`GlobeCryptoOverlay.tsx`,
  `app-popouts.tsx`): `WorkspaceDetail` and `BotTheater` are
  React.lazy (LOADING WORLD fallback); popout kinds load async.
  These were the remaining static chains (globe overlay →
  CryptoWorkspaces-detail → index; popouts → BotTheater →
  worker-runtime → index).
- **Generated module split** (`generate-encyclopedia-data.mjs`):
  emits `encyclopedia-core.ts` (families/canonical-60/counts,
  19,671 B) + `encyclopedia-index.ts` (2,784 records,
  1,253,615 B); `encyclopedia-data.ts` is now a re-export barrel
  for existing importers/tests. Small-only importers
  (structured-depth, lifecycle-data, bot-knowledge, mobile
  registry/EncyclopediaScreen counts) point at core directly.
- **recharts removed** from `package.json` dependencies — zero
  imports in src/packages/mobile/scripts (verified by grep).
  `package-lock.json` is gitignored in this repo; next install
  prunes it.

## Honesty / behaviour notes

- Encyclopedia counts stay synchronously measurable from the
  generated module (tests load it directly); nothing became
  fetch-on-demand data.
- Lazy chunks keep the `world-*` naming contract: excluded from
  precache, CacheFirst runtime cache, honest offline states.
- First STAR send / first deep search on a fresh device now
  fetches a chunk; subsequent uses are cached. Smoke inlines
  chunks via esbuild, so real lazy latency is a preview-gate
  check, not a smoke claim.

## Sizes

Measured in-lane (vite build, same machine):

- Before: entry `index-*.js` 4,514.05 kB (gzip 1,057.65 kB);
  precache 7 entries, 4,562.95 KiB.
- After: entry `index-LmQYXlGu.js` 2,003.15 kB (gzip 589.51 kB),
  precache 7 entries, 2,100.65 KiB. Entry −2,510.90 kB (−56%),
  precache −2,462.30 KiB. Proof: `subaction-` occurs 0 times in
  entry; the index sits in lazy `world-encyclopedia-index-*.js`.
  65 world chunks total, under the 80-entry runtime-cache cap.
  STAR assets (144,446 B) serve from `dist/star/` outside
  precache.
