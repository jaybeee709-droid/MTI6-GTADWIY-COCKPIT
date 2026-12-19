# Browser Command Center — Dec 19, 2026

Owner-directed: real visible browser surface in MTI6, Chrome/Edge-style,
permanently pinned Cash App / PayPal / Chime tabs, STAR bottom-right,
bot permission indicators.

## Built
- Permanent pinned strip under the top bar (🌐 Browser + 📌 Cash App /
  PayPal / Chime, each labelled NOT_CONNECTED), one-tap 56px buttons.
- Expandable Browser Command Center panel (lazy chunk): tab bar
  (Home + finance tabs, pin/unpin with aria-pressed), address bar
  (https only, opens a real browser tab — sites refuse embedding),
  finance panels with official links, balance NO_DATA (never $0),
  intelligence assignment/risk/prepare per account, STAR bottom-right.
- Bot permissions: monitor/track/notify NOT_GRANTED, records/reports
  PREPARE_ONLY, transfer/purchase/pay DISABLED. CAN_EXECUTE=false.
- Pins/active tab persist in localStorage `mti6-browser-cc-v1`
  (corrupt data falls back to defaults; IndexedDB stays v3).

## Honesty boundaries
Pinning is not connecting. No passwords, sessions, login, scraping,
credentials or money access. Connecting any account needs a
provider-supported connection + owner grant — a reserved gate.
Screens stay 25; this is a shell surface, not a new screen.

## Verification
`scripts/browser-command-center-test.mjs` 9/9; tsc clean; build OK;
route smoke 89/89; bundle total JS 1665/1680, CSS 16/16 WITHIN.
Sweep **523** runner-discovered suites (discovered, not passed).
