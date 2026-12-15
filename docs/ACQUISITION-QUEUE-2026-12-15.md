# Owner Acquisition Queue — Lane 21 (2026-12-15)

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Owner instruction: always fetch APIs / wallets / wireless APIs / RPCs to get
functions; if one needs signing on, move to the next one.

Hard lines held: bots never sign up as the owner, never fetch/store keys,
never connect wallets. Keyless endpoints that work are wired directly;
anything needing the owner is queued one by one with exact steps.

## Built
- Single-home registry `packages/knowledge-data/src/acquisition-queue.ts`
  (+ package export, web shim `src/acquisition-queue.ts`, mobile imports
  package source).
- 8 owner cards in order: 1 watch-only wallet public address, then the
  7 keyed seams (Helius, CoinMarketCap, LI.FI, Relay, OpenAQ, NASA FIRMS,
  LocationIQ) with official signup link, env var NAME, what it unlocks,
  exact owner steps. Live KEY PLACED / NOT_CONFIGURED / UNKNOWN from
  `fetchKeyedSeamStatus()`; UNKNOWN when gateway absent, never assumed.
- Web panel in Bot Operations after ApiTierPanel; mobile parity card in
  BotOperationsScreen (registry state only, live status UNKNOWN labelled).
- Keyless wired this lane: Meshtastic wireless hardware catalogue
  (api.meshtastic.org, 200 + CORS *, counts only, fetch-on-demand).

## Probe record 2026-12-15 (Origin header; limits UNKNOWN unless returned)
Wired/already live: Meshtastic hardware, Base/Arbitrum/Optimism public
RPCs (wallet pipeline + RPC federation), Ankr ETH RPC (fallback only),
mempool.space tip. Blocked keyless, queued not stalled: Solana public RPC
403 → Helius card; Polygon RPC 401 → PublicNode fallback already wired;
OpenAQ 401 → card; PurpleAir 403 key-missing → candidate after OpenAQ;
adsb.lol 200 no CORS → needs gateway proxy leg; ThingSpeak works but
public demo channels are unknown-provenance third-party data, not wired
as truth.

## Counts unchanged
DEX58 56/58+2, API panel 72+7 (Tier 13 sibling lane moves panel to 78),
screens 25, smoke 89, Angels 7, encyclopedia 2,784 UNVERIFIED.
IndexedDB v3, CAN_EXECUTE=false untouched.
