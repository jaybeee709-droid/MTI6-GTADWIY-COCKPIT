# Wireless APIs + RPC Federation Depth — 2026-12-15

Owner: "always fetch the apis, the wallets, wireless api's, rpc's etc to get our functions."
Lane 27, base e557854, local only.

## Wireless catalogue (12)
- **PROBE_MEASURED_2026_12_15 (3, keyless HTTP 200 + CORS \* measured with browser Origin):**
  Sensor.Community (citizen air quality, UNVERIFIED uncalibrated), TTN Packet Broker Mapper
  (LoRaWAN gateway metadata only, not sensor payloads), Helium Entity API (hotspot registry;
  active field deprecated, never live status).
- **DISCOVERED_UNVERIFIED (2):** OpenSky ADS-B (CORS restricted, proxy seam), adsb.lol/adsb.fi.
- **NOT_BROWSER_READY (2):** Meshtastic public MQTT, APRS-IS/CWOP TCP — NOT_CONNECTED until a
  relay seam exists. Receive-only forever; never inject packets.
- **KEYED_SEAM (3):** OpenAQ, PurpleAir, aprs.fi — owner key decision, server-side only.
  No keys fetched, none in client.
- **AVOID_STALE (2):** airplanes.live (free API down), api.helium.io/v1 (superseded).

DISCOVERED ≠ VERIFIED ≠ SUPPORTED. A probe is a moment, not a promise.

## RPC depth (extends rpc-federation single home)
Additions measured 2026-12-15 (eth_chainId correct + CORS \*): dRPC Ethereum/Base/Polygon,
PublicNode Solana. 1RPC rate-limited on probe — recorded, not wired live. mempool.space REST
indexer recorded-unverified (not Bitcoin Core RPC). Latency is measured-only:
`deriveLatency()` defaults NOT_MEASURED with null — never 0, never estimated, no health score.
Reads only; no signing/broadcast; CAN_EXECUTE=false untouched.

## Surfaces
Web `WirelessRpcPanel` in Globe Infrastructure tab; mobile parity card in Operations.
Same registry `packages/knowledge-data/src/wireless-rpc.ts`. No new screen/section/count.
