# Mobile Parity Expansion — sheets + Expo checklist (2026-12-16)

Base `3bcdd02`, lane `lane/mobile-95`. Local commit only; no push,
no main/production, no money, no secrets, screens untouched.
New files only: `src/mobile-parity-expansion.ts`,
`scripts/mobile-parity-expansion-test.mjs`, this doc.

## What it does

Carries the new web control layer (25 per-screen toggle/selector
decks + immersive universal controls, zoom, sonic studio) into an
explicit **mobile sheet specification**, and pins an **Expo parity
checklist** cross-checked against the real `mobile/package.json`,
`mobile/app.json`, and `mobile/src/screens` on disk.

- **Structure 25/25** — parity measured from code (Wave75 census
  composed whole), MEASURED_LIVE 0. Structure is not device proof.
- **25 bottom sheets**, one per screen: toggles render as switch
  rows; selectors as scrollable chip-rows (≤4 options) or list-sheets
  (>4); detail lives behind zoom, clutter rule `detail-behind-zoom`.
- **Zoom**: tap a row → full-screen sheet (shared zoom state machine,
  `form: 'sheet'` when narrow), close returns to origin, STAR
  accessible throughout.
- **Locked gates stay locked on mobile**: LOCKED_GATE and
  NOT_CONNECTED rows render disabled with their gate reason, never
  default-on. Execution DISABLED, `canExecute` false everywhere.
- **Touch targets**: 48dp spec target per row — proof UNMEASURED.

## Honest states (never promoted)

- **360px / Galaxy proof UNMEASURED** — rendered 360px layout,
  Galaxy A14 5G restart persistence (restart claim
  BLOCKED_UNMEASURED; kv session-only never relabelled persisted),
  and preview unlock-and-approve are Daniel's device session, owed
  and named in the census. Nothing here claims them.
- **Mobile sound NOT_CONNECTED** — sonic packs and tap cues are
  specified, but there is no `expo-audio` dependency, so no cue is
  claimed audible on device. Same honesty for `expo-haptics` and
  `expo-notifications` (push), all absent from `mobile/package.json`.
- **Sheets SPECIFIED_NOT_WIRED** — the spec is complete and tested;
  the mobile sheet UI component is not built yet and is not claimed
  rendered. Building it touches mobile screens and needs its own
  scoped go-ahead.
- **STRUCTURE_PRESENT** checklist items (25 screens + Sections,
  navigation, safe-area, status-bar, expo-sqlite records, encrypted
  MMKV kv, SecureStore, dev-client) are verified against deps/files
  by the test; on-device behaviour remains UNMEASURED.

## Expo parity checklist (18 items)

8 STRUCTURE_PRESENT · 3 SPECIFIED_NOT_WIRED (toggle sheets,
selector sheets, zoom sheets) · 3 NOT_CONNECTED (sound, haptics,
push) · 3 UNMEASURED_DEVICE (360px, Galaxy restart, preview
unlock) · 1 LOCKED_GATE (financial execution). The test fails if a
dependency claim drifts from `mobile/package.json`, if 360px is
promoted to measured, or if a deck is dropped below 25 sheets
(negative controls included).

## Next moves (not done here)

1. Daniel: Galaxy session — rendered 360px, restart persistence,
   preview unlock-and-approve. That converts UNMEASURED to measured.
2. Scoped build: render the sheet spec in mobile (switch rows,
   chip-row/list-sheet selectors, zoom sheet) behind the same
   honest states.
3. Dependency decision: add `expo-audio` (+ haptics) only when
   mobile sound is wanted wired; until then NOT_CONNECTED stands.
