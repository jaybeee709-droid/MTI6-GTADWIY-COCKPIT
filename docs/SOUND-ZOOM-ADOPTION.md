# Sound / Zoom Adoption

One decision layer so every screen sounds and zooms the same
honest way, instead of each screen inventing its own cues.
`src/sound-zoom-adoption.ts` bridges what already exists —
`sound-engine.ts` (16 local WebAudio cues),
`immersive-command.ts` (zoom lifecycle, profit/loss truth,
5-level alerts, Sound & Voice Studio prefs, priority queue),
`screen-controls.ts` (25 per-screen control decks).

## Honest state

**CONTRACT_READY, wired: false.** This lane does not touch the
screens family, so no screen calls this yet. A screen adopts
by calling the functions below; it may only be called wired
after that is verified in preview (and on the Galaxy for
actual sound). Presentation/local-pref only — nothing affects
canonical data, taxonomy, provenance, financial state,
permissions or execution. Execution stays DISABLED.

## Per-screen cue map

`SCREEN_CUE_MAP` covers all 25 control decks. Each entry:
sound class, governing channel, interface cues
(enter/tap/select/toggle-on/toggle-off/zoom-in/zoom-out/
open/close/success/error/milestone), and the measured-only
financial cues it may ever request.

- **financial** (10): crypto, earnings, wallet,
  opportunities, positions, crypto-market, accounts-finance,
  money-radar, opportunity-dashboard, crypto-workspaces —
  the only screens that may request win/lose/profit/loss.
- **alerting** (6): globe, security, cockpit-status,
  operations, bots, web-bot-work.
- **interface** (9): the rest — interface cues only.

`cueForScreenEvent(screenId, event, prefs)` returns a
`CueDecision { play, cue, channel, priority, label, reason,
silenceReason, visibleEquivalent, victory }`. Unknown screen
refuses (`UNKNOWN_SCREEN`) rather than inventing a sound.
Audio is never the only signal: every decision carries a
visible equivalent.

## Zoom states

`zoomAdoptionTransition(window, action, prefs)` runs the
lifecycle closed → illuminated → expanding → open →
minimized/maximized → closing → closed, sheet on phone /
panel on desktop, STAR always accessible, close returns to
origin. Illegal actions change nothing and sound nothing
(`ILLEGAL_ZOOM`). Mute or reduced motion silences the
whoosh but **never blocks the zoom** — the state still
moves and is shown.

## Profit/loss truth

`cueForFinancialEvent({ screenId, kind, measured, tier,
amount }, prefs)`:

- Victory (`win`/`profit`) only for verified realized
  profit/payout with measured evidence, on a financial
  screen, with a measured amount whose sign matches.
- `amount: null`/missing is **NO_DATA** — not zero, refuses.
  Measured **zero** is neither profit nor loss, refuses.
  Sign contradiction refuses (`SIGN_MISMATCH`). Profit cue
  on a non-financial screen refuses (`WRONG_SCREEN`).
- Unrealized, estimate, simulated and opportunity-discovered
  get distinct non-victory cues with honest labels — never a
  profit sound. Unmeasured realized/risk/failure refuse.
- Measured risk-threshold / liquidation-warning route to the
  alert channel at high/critical priority.

## Alert priority

`cueForAlert(screenId, level, prefs, { active })` uses the
5 levels information(1) → critical(5). Critical sounds only
for a genuine **active** condition — never decorative; red
stays critical-only. `shouldPreempt(playing, incoming)`:
strictly higher priority preempts; equal/lower queues behind
(the existing priority queue) so many bots never become
competing noise.

## Mute / quiet / reduced motion

Gate order, strongest owner setting reported first:
mute → volume-off → quiet mode (only high/critical alerts
sound) → category off → reduced motion (zoom whooshes only;
other cues still sound) → not-armed (first user tap arms the
engine, autoplay law). `adoptionPrefsFromStudio(studio,
armed)` derives these from Sound & Voice Studio prefs;
master volume off is a mute, and `armed` must come from the
real engine, never assumed.

## Verification

`scripts/sound-zoom-adoption-test.mjs` — cue-map coverage,
gate reasons, quiet/alert behaviour, profit/loss truth
(incl. NO_DATA vs zero vs sign), full zoom lifecycle, and
reduced-motion/mute never blocking zoom. Typecheck with
`npx tsc --noEmit`. Not yet wired into screens; device sound
proof remains the owner's Galaxy check.
