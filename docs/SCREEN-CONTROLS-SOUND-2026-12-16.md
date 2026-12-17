# Screen Controls Galore + Immersive Sound — 2026-12-16

Daniel 20:24 EST: toggles/scrollable selectors galore on every
screen to kill clutter; tap a selection and the screen zooms
focus on it; one click picks a list item or turns it on; add
click, zoom, winning, losing, profit, loss and alert sounds —
everything immersive.

- `src/screen-controls.ts` — control decks for all 25 screens
  (toggles + scrollable selectors per screen, honest
  LOCAL_PREF / LOCKED_GATE / NOT_CONNECTED states, execution
  controls locked OFF, nothing affects canonical state).
- `src/components/settings/ScreenControlsPanel.tsx` — Settings
  panel: screen selector, tap row to zoom focus / tap again to
  zoom back, one-tap toggles, one-tap list picks, immersive
  sound mute toggle + volume selector + sound preview.
- `src/sound-engine.ts` — local WebAudio generated tones, no
  external files. 16 cues: click, select, toggle on/off, zoom
  in/out, open, close, win, lose, profit, loss, alert,
  milestone, error, success. Default on at medium volume,
  armed by first user tap (autoplay law), mute persisted.
  Win/lose/profit/loss cues refuse unmeasured events — a sound
  never fabricates earnings. Reduced motion silences zoom.
- Shared ToggleSwitch/ScrollSelector now click/select-sound
  on tap across screens.

Sweep re-derived 452 → 453 with
`scripts/screen-controls-sound-test.mjs`.
