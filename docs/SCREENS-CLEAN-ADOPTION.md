# Screens Clean Adoption — declutter plan for all 25 screens

Lane SCREENS, base `3bcdd02`. Record/plan layer:
`src/screens-clean-adoption.ts` +
`scripts/screens-clean-adoption-test.mjs` + this doc.
Lane 1 controls-into-screens (base `6e1688a`) then adopted
11 decks on-screen via `ScreenControlDeckStrip`; routes,
deck contents, and the Settings host were not modified.

## What already exists (built on, not rebuilt)

- `src/screen-controls.ts` — one control deck per screen:
  one-tap toggles + scrollable selectors + zoom-focus,
  hosted today by the Settings `ScreenControlsPanel`.
- `src/settings-first.ts` — setup lives in Settings;
  `display.declutter-secondary` (Declutter Secondary
  Screens, default ON) hides setup widgets outside Settings,
  alongside compact density, scrollable selectors, view mode.
- Appearance Studio law — appearance changes how MTI6
  looks, never what MTI6 is.

## Honest adoption states

| State | Meaning | Count |
|---|---|---|
| `SETTINGS_HOSTED` | The deck host itself (Settings only) | 1 |
| `DECK_READY` | Deck exists + hosted in Settings; on-screen declutter not yet rendered/verified on that screen | 13 |
| `ON_SCREEN_ADOPTED` | Deck rendered on the screen itself (`ScreenControlDeckStrip`, Lane 1 controls-into-screens) | 11 — code fact only, not rendered-verified |
| `VERIFIED_CLEAN` | Owner-verified in Deploy Preview at 360px | 0 — not claimed |

Code landing is never evidence of a clean rendered screen.
`canAdvanceAdoption()` advances one state at a time and
only with its named evidence: deck actually rendered
on-screen, then owner preview verification at 360px, with
the route unchanged throughout. Declutter targets
(0 setup widgets outside Settings, primary content first,
deck behind one tap, zoom-focus for detail) are
`RECORD_ONLY` plan targets — measured clean screens: 0.

## Laws held

- **Routes unchanged**: `routeId === screenId` for all 25;
  no route added, renamed, or removed.
- **Settings-first**: every row anchors to Settings as host
  and `display.declutter-secondary`; turning declutter off
  restores widgets, data untouched.
- **Appearance never canonical**: `appearanceOnly: true`,
  `affectsCanonical: false` on every row. Forbidden to
  touch: canonical data, IDs, taxonomy, provenance,
  verification, financial state, permissions, authority,
  routing, credentials, execution.
- **Toggles/selectors galore, honestly**: 168 deck controls
  (121 toggles, 47 selectors), census cross-checked exact
  against the screen-controls registry. 21 `LOCKED_GATE`
  controls stay visible, disabled, with reasons;
  5 `NOT_CONNECTED` stay labelled, never faked.
  Execution stays DISABLED everywhere.

## Declutter plan (same six steps, every screen)

1. Lead with primary content; move every setup widget to
   Settings (settings-first).
2. Expose the screen's toggles + selectors as one clean
   deck, not scattered rows.
3. Detail lives behind zoom-focus on tap; tap again /
   close zooms back.
4. Locked gates stay visible/disabled with reasons;
   NOT_CONNECTED stays labelled.
5. Declutter ON hides setup outside Settings; OFF restores.
6. Verify rendered at 360px in Deploy Preview before any
   `VERIFIED_CLEAN` claim.

## The 25 screens

| Screen | Label | Adoption | Controls | Toggles | Selectors | Locked | Not conn. |
|---|---|---|---:|---:|---:|---:|---:|
| globe | World Map | DECK_READY | 8 | 6 | 2 | 0 | 0 |
| crypto | Crypto World | DECK_READY | 8 | 6 | 2 | 1 | 1 |
| earnings | Earnings World | DECK_READY | 8 | 6 | 2 | 1 | 0 |
| bots | Bot Operations | DECK_READY | 8 | 6 | 2 | 2 | 0 |
| wallet | Urban Wallet | DECK_READY | 8 | 6 | 2 | 1 | 1 |
| opportunities | Opportunities | DECK_READY | 7 | 5 | 2 | 1 | 0 |
| positions | Positions & Assets | DECK_READY | 7 | 5 | 2 | 1 | 0 |
| encyclopedia | Encyclopedia | DECK_READY | 6 | 3 | 3 | 0 | 0 |
| security | Security World | DECK_READY | 7 | 6 | 1 | 1 | 0 |
| settings | Settings World | SETTINGS_HOSTED | 8 | 5 | 3 | 0 | 1 |
| cockpit-status | Cockpit Status | ON_SCREEN_ADOPTED | 7 | 6 | 1 | 0 | 0 |
| knowledge | Knowledge | ON_SCREEN_ADOPTED | 6 | 3 | 3 | 1 | 0 |
| mission-tasks | Mission Control Tasks | ON_SCREEN_ADOPTED | 6 | 4 | 2 | 0 | 0 |
| mission-projects | Mission Control Projects | ON_SCREEN_ADOPTED | 6 | 4 | 2 | 1 | 0 |
| resource-tracker | Resource Tracker | ON_SCREEN_ADOPTED | 6 | 5 | 1 | 1 | 0 |
| crypto-market | Crypto Market | ON_SCREEN_ADOPTED | 7 | 5 | 2 | 1 | 0 |
| bot-profile | Bot Profile | ON_SCREEN_ADOPTED | 7 | 6 | 1 | 1 | 0 |
| operations | Operations | ON_SCREEN_ADOPTED | 6 | 3 | 3 | 1 | 0 |
| accounts-finance | Accounts & Finance | ON_SCREEN_ADOPTED | 6 | 5 | 1 | 1 | 1 |
| web-bot-work | Web — Bot Work | ON_SCREEN_ADOPTED | 6 | 5 | 1 | 2 | 0 |
| data-analytics | Data Analytics | ON_SCREEN_ADOPTED | 6 | 4 | 2 | 1 | 0 |
| crypto-workspaces | Crypto Workspaces | DECK_READY | 6 | 4 | 2 | 1 | 0 |
| money-radar | Money Radar | DECK_READY | 6 | 4 | 2 | 1 | 0 |
| opportunity-dashboard | Opportunity Dashboard | DECK_READY | 6 | 4 | 2 | 1 | 0 |
| gtadwiy | GTADWIY | DECK_READY | 6 | 5 | 1 | 0 | 1 |

Per-screen primary focus, plan, next step, and verification
gate live in `SCREENS_CLEAN_ADOPTION` (module), so a future
on-screen adoption lane executes against records, not prose.

## Next step

Lane 1 (controls-into-screens) rendered the deck on 11
screens behind one tap (`ScreenControlDeckStrip`:
cockpit-status, knowledge, mission-tasks, mission-projects,
resource-tracker, crypto-market, bot-profile, operations,
accounts-finance, web-bot-work, data-analytics). The other
13 non-host screens stay `DECK_READY`, honestly, until their
own on-screen pass. Daniel verifies at 360px in preview
before any `VERIFIED_CLEAN` claim.
