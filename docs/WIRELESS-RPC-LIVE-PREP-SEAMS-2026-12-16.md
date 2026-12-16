# Wireless/RPC Live-Prep Seams — 2026-12-16

Lane `lane/wireless-rpc`, base `3206abf` (live-prep integration, sweep 442).
Daniel go-ahead for the live-prep lane. Local commit only — no push,
no main/PR #1, no money, no secrets, no accounts, no network calls.

## What was already there (not rebuilt)

- `packages/knowledge-data/src/wireless-rpc.ts` — wireless *API* catalogue
  (Sensor.Community/TTN/Helium/Meshtastic/APRS…), 12 sources, honest states.
- `packages/knowledge-data/src/rpc-federation.ts` — tiered RPC federation,
  probe records 2026-12-13, keyed Alchemy/Helius server-only, VPS planned.
- Web `WirelessRpcPanel` (Globe Infrastructure) + mobile parity (Operations).

## Gap this lane fills

The 2026-12-08 wireless *services* inventory (device radios) existed only
as a document, and RPC federation had no per-chain live-prep seam layer.
New canonical module `packages/knowledge-data/src/wireless-device-rpc-seams.ts`
(re-exported at `src/wireless-device-rpc-seams.ts`, package export declared):

### Device wireless seams (9, all NOT_CONNECTED)

Wi-Fi, cellular 5G/LTE, mobile hotspot, Bluetooth 5.2, NFC
(capability `UNKNOWN_ON_HANDSET` — region-dependent on the Galaxy A14 5G),
Tailscale (overlay, not a radio; NOT CONNECTED per 2026-12-08 read-only
check), GPS (positioning; no location read), Wi-Fi Direct, local discovery
(mDNS/SSDP/Quick Share). Every seam: `networkCall: false`,
signal/throughput `null` (UNKNOWN, never zero), exact owner step on the
handset, risk label. Wi-Fi/cellular/hotspot/NFC/Tailscale credentials are
`OWNER_ONLY_NEVER_COLLECTED`. The phone being online does not make an
MTI6 seam connected. `deriveDeviceWirelessState()` flips a seam only on
owner-authorized, timestamped, sourced measured evidence handed in.

### RPC federation seams (12, all NOT_CONNECTED in this read)

Ethereum, Base, Solana, Polygon, Arbitrum, Optimism, BNB, Avalanche,
Bitcoin (REST indexers, not Core RPC), NEAR, Polkadot, self-hosted VPS
(planned). Seams reference endpoint ids in the existing registries
(resolved by `wirelessDeviceRpcViolations()` — no dangling refs, no copied
URLs). Keyed legs named only (Alchemy for ETH/Base, Helius for Solana),
`keyValue: null`, `networkCall: false`. Read-only methods only;
`eth_sendRawTransaction`/signing forbidden on every seam.
`deriveRpcSeamState()`: no probe → NOT_CONNECTED with nulls; failed probe
→ UNREACHABLE/UNKNOWN; wrong chainId → CHAIN_MISMATCH; measured probe →
LIVE_MEASURED. Historical probe records are records, not current liveness.

## Surfaces

Existing `WirelessRpcPanel` (web + mobile parity) now renders both seam
lists NOT_CONNECTED. No new screen/section/count. Colour law kept
(cyan/amber/violet, no green/red), 44px targets, 360px-safe wrapping.

## Tests

Extended `scripts/wireless-rpc-test.mjs` (no new suite — sweep stays 442):
14 → 28 checks covering seam honesty, credential rule, derivation refusal
and flip conditions, endpoint-ref resolution, read-only/forbidden methods,
no-fetch/no-key in the seam module, panel/package wiring, STAR line.

## Still Daniel's gates

Actually connecting any wireless service (each needs his go-ahead + handset
step), Tailscale join approval, key placement for Alchemy/Helius, VPS
rental, and any live RPC probe wiring through the gateway. Nothing here
connects, pairs, enables, probes, signs, or broadcasts.
