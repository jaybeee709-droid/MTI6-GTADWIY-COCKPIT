# Globe Visual 2 — Lane 28 (Dec 15, 2026)

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Visual depth pass only. No new data claims, geography, alerts, counts,
or live status. Base e557854; counts unchanged (DEX58 56/58+2, API
panel 72+7 at base, screens 25, modes 31, globe modes 28 = 6 LIVE /
12 PARTIAL / 10 FUTURE).

## Built
- **Universe cards** (`GlobeUniverseCards.tsx`): status pill per card
  (LIVE / DISCOVERY / STAR / NOT_CONNECTED / UNVERIFIED / REGISTRY) —
  text + colour, pill never truncates at 360px, label truncates;
  top-accent edge, navy gradient depth, shadow, press scale, cyan
  focus ring. Green/red absent from code.
- **View Mode Orb** (`GlobeViewModeOrb.tsx`): PARTIAL chip amber
  #FFB020 everywhere (was silver — PARTIAL must never look
  neutral-complete); FUTURE dashed grey chip + row, still a no-op;
  orb ring + micro-label carry active state (LIVE cyan / PARTIAL
  amber / CUSTOM + open violet #8B5CFF STAR); aria-label names mode
  and state; sheet sticky header states counts plainly
  (6 LIVE · 12 PARTIAL · 10 FUTURE); selected row ▸ marker.
- **Recorded focus** (`GlobeLivingDepth.tsx`): violet reticle panel,
  RECORDED FOCUS pill, "Saved viewpoint — not live" sublabel;
  recorded focus never upgrades a mode/layer state; no pulse loop.
- **Worker-audit fixes folded in:** orb active-mode derivation now
  globeType-aware (Wireframe/Holographic no longer read back as
  Electric Blue Command); GTADWIY universe card added (FREE ROAM,
  PARTIAL, interiors NOT_CONNECTED). Flagged not fixed in-lane:
  derived card counts, LIVE-mode definition vs unavailable[],
  green-for-presence in GlobeInfrastructurePanel/GlobeSidebar-2,
  Daily Victory green, two golds, recorded-focus evidence refresh.
- **Mobile parity** (`GlobeViewModesPanel.tsx`): FUTURE dashed chip,
  selected ▸ marker; PARTIAL already caution-amber, 44px token kept.

## Honesty
No fake geography/pins/alerts; globe red remains verified-active
only and is not introduced here; PARTIAL/FUTURE labelling never
upgraded by colour. 360px rendered check owed at preview gate
(local build = Owner lock only).

## Verify
`node scripts/globe-visual2-test.mjs` plus globe-visual,
globe-view-modes, globe-living-depth, tsc, build, route smoke.
