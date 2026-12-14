# Earnings Immersive Shell + Map Center (Track A, 2026-12-13)

Daniel, Dec 13 9:21 PM: Earnings World screens like the DEX58
immersive — click Earnings World Engine, see the World Map Engine
**smaller in the centre**, stars/screens around it, click each
screen and it pops immersive large centre.

## What Track A built

- **Contract (single home):** `packages/knowledge-data/src/earnings-immersive.ts`
  (web shim `src/earnings-immersive.ts`; Expo mobile/tablet imports
  the same file). Pure logic: screen registry records, groups/filter,
  presenter rotation, map-pin derivation, colour-law tone, pop
  tabs/sizes, sublayer pin toggle, honesty violations, STAR line.
- **UI:** `src/worlds/EarningsImmersiveShell.tsx`, mounted first in
  `EarningsWorld` (full D4 map detail, sitemap, Universal Dashboard
  and hub panels stay below, unchanged).
  - Smaller master **World Engine Map** centre (flat map, Earnings
    filter) — explicitly **not the Crypto Globe**.
  - 26 screen stars/chips around the map (left/right columns on
    tablet/desktop; grouped 44px chips under the map on phone),
    category filter across 7 groups.
  - Click a screen → immersive pop large centre over a backdrop
    (Esc/backdrop close, focus trap + return), SCREEN / MISSION /
    PROGRESS tabs, sublayer dock with pin/unpin (session only),
    S/M/L resize (never in phone portrait), related constellation
    labelled, operating modes only where suited.
  - STAR (he/him) supervises; a canonical Tribe principal presents
    (JUDAH…BENJAMIN rotation, presentation only).
  - `prefers-reduced-motion` disables star twinkle.

## Truth law

- Navigation stars around the map are **selectors, not places**.
  Geographic pins exist only from a sourced recorded opportunity
  with a real recorded location on a D4-eligible category;
  otherwise the map reads **NO_PINS** plainly.
- Canonical Earnings 20 untouched verbatim/order — screens map onto
  them via `canonicalRefs`; expansion lanes stay labelled.
- Crypto Earnings is a cross-world seam screen and **never pins**
  on the flat master map.
- Qualitative bands only, no 0–100 scores; UNKNOWN never zero/$0;
  no fake data/pins/prices/activity. Colour law: violet bots/STAR,
  green profits/verified only (absence never green), red confirmed
  alert only.

## Track B/C seam

Plug screen content without forking the shell:

```tsx
<EarningsImmersiveShell
  records={records} summary={summary}
  screens={[/* EarningsImmersiveScreen records:
               same id replaces a default, new id appends;
               invalid records are refused whole */]}
  renderScreenContent={(screen) => /* SCREEN-tab content */}
/>
```

Default SCREEN tab renders the honest structured screen (summary,
evidence, canonical mapping, pin rule, sublayers) until B/C fill it.

## Verify

```
node scripts/earnings-immersive-shell-test.mjs
npx tsc --noEmit
npm run build
node scripts/route-smoke-test.mjs   # read output directly, 88/88
```

Preview navigation: open **Earnings World** → immersive shell is
the first surface → filter by category → tap any screen star →
immersive pop centre → SCREEN/MISSION/PROGRESS, pin sublayers,
S/M/L resize (tablet/desktop/landscape), related constellation.
