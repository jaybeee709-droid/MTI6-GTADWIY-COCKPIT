# Wave 14 Mobile Depth Census — 2026-12-16

Parity is structure, not depth. Mobile parity stays closed at
25 sections, dedicated parity 25/25 — but the honest shell
census at this base is 11 NOT_CONNECTED + 1 UNAVAILABLE +
3 UNKNOWN + 10 UNVERIFIED: 12 gap sections present-not-live,
13 unproven sections, and zero LIVE/VERIFIED shell states.
This lane cross-tabulates that census by tab/stack target and
audits registry integrity so no state can be rounded up.

## Surface

- `mobile/src/data/depthCensusWave14.ts` — pure derivation
  over the section registry + Wave 10 depth census: state ×
  target cross-tab with honesty labels (GAP_PRESENT_NOT_LIVE /
  UNPROVEN_NOT_LIVE / CLAIM_STATE_DRIFT), gap share, registry
  integrity (unique ids/titles/targets, subtitles, glyphs),
  owner-gated dimension/step census, and a self-check that
  chains the Wave 10 violations with negative controls
  (a mutated LIVE shell state is flagged, never adopted).
- `mobile/src/components/MobileDepthCensusPanel.tsx` — mounted
  inside the existing Cockpit Status section beside the Wave
  10 depth panel. No new section, tab, or store; counts
  unchanged (25 sections, parity 25/25). The earning lane's
  InboxDollars #11 mobile parity panel mounts inside the
  existing Earnings section in the same wave, also with no
  new section.

## Truth labels

- Structure parity: 25/25 derived from the registry,
  MEASURED_FROM_REGISTRY (Wave 10 dimension).
- Gap sections (NOT_CONNECTED / UNAVAILABLE): present, not
  live. UNKNOWN / UNVERIFIED sections: unproven, not live.
  LIVE / VERIFIED / DEMO / STALE shell states: absent, and
  any appearance is flagged CLAIM_STATE_DRIFT until a
  measured-evidence wave separately authorizes it.
- Galaxy device proof (install, force-stop restart
  persistence, rendered 360px): UNMEASURED, owner-gated —
  Daniel's step. Nothing here claims it.
- Execution: DISABLED, canExecute false, worker runtime
  NOT_CONNECTED, no provider key on device. Depth never means
  execution.

## Counts

Sections 25, parity 25/25, screens 25, API panel 84+7, DEX58
53+2+3+0 unchanged. Deliberate moves: mobile component files
+1, mobile data modules +1, sweep suites +1
(wave14-mobile-depth-census-test).
