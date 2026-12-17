# Universal Network Expansion — 2026-12-16

Source: Daniel paste 2026-12-16 18:46 EST (proposal), reconciled
against live state before building. Code:
`src/universal-network-expansion.ts` (+ test suite; sweep 447).

## Reconciled live state (dated record, re-probe before relying)

- RPC federation probe 2026-12-16 ~18:45 EST: **53 rows, 48 LIVE
  read-only** (Ethereum, Base, Polygon, Arbitrum, Optimism, BNB,
  Avalanche, Solana, Bitcoin, zkSync, Linea, Scroll, Tron,
  Cardano, TON, Sui, Aptos, NEAR, Polkadot, Stellar, Algorand,
  Hedera, EOS, and more), **Blast + Moonbeam UNREACHABLE**,
  Alchemy/Helius keyed legs + Daniel VPS NOT_CONNECTED.
- NASA FIRMS: key KEY STORED in Netlify
  (`MTI6_NASA_FIRMS_MAP_KEY`, name only) awaiting next deploy;
  gateway still reports not configured until then.
  KEY STORED != CONNECTED.
- Live-verified same day: CoinGecko, CoinMarketCap,
  Frankfurter currency, Cloudflare DNS, Solana public RPC.

## What was added (catalog seams, all honest states)

1. **17 chain expansion seams** NOT_CONNECTED / UNMEASURED /
   UNVERIFIED / execution DISABLED: Litecoin, XRP Ledger,
   Cosmos Hub, Osmosis, Starknet, Lightning, Stacks, Rootstock,
   Filecoin, Internet Computer, IOTA, Helium, Render, Akash,
   Monero, Tezos, Injective. Each carries a 6-step fallback
   ladder (keyed RPC → independent RPC → public RPC →
   indexer/explorer for supported capabilities only → labelled
   stale cache → explicit UNAVAILABLE).
2. **18 wireless tier seams** NOT_CONNECTED: Tier 1 Tailscale,
   Wi-Fi, Ethernet, GPS, Bluetooth, USB; Tier 2 cellular,
   hotspot, LAN/mDNS discovery, Wi-Fi Direct, NFC, WireGuard,
   SSH remote admin, offline sync; Tier 3 Matter/Thread,
   Zigbee/Z-Wave, LoRa/LoRaWAN, satellite (hardware-gated, no
   purchase authorized). Sensitive features (location,
   Bluetooth scanning, discovery, hotspot, NFC) are
   OWNER_ONLY_EXPLICIT — STAR never silently activates them.
3. **27 data family seams** with honest states
   (LIVE_VERIFIED_RECORD / CONFIGURED_UNVERIFIED /
   KEY_STORED_AWAITING_DEPLOY / NOT_CONNECTED) and per-family
   licence notes: free access != commercial-use rights
   (e.g. Open-Meteo free tier is noncommercial-only), which
   matters because MTI6 has earning surfaces.
4. **Network Fallback Engine** (pure routing logic,
   `selectRoute`): $0 budget enforced, capability-aware
   (explorer != RPC), quota-aware (unknown quota labelled
   UNKNOWN, never unlimited), licence-aware for commercial use,
   stale cache labelled with age, honest UNAVAILABLE end state,
   execution-class capabilities refused by construction.
   No network call, no key, no device activation in this layer.

## Rules that stay intact

Free-first; $0 budget until Daniel specifically changes it;
read/observe only, signing/broadcasting/trading/bridging
disabled; duplicate accounts under different emails stay
separate with separate quotas; DeepSeek excluded; configured
!= live-tested; a dated LIVE record is not a liveness claim.

## Next (owner-gated, in order)

1. Next deploy → live-test NASA FIRMS.
2. Live-test configured-but-unverified legs one by one
   (Geoapify, Transitland, Windy, Twitch, ADS-B, GDACS,
   Alchemy/Etherscan/Helius read-only).
3. LI.FI/OpenAQ verification, Relay signup (quotes only).
4. Keys dashboard-to-Netlify: AssemblyAI, Mapbox, Ollama,
   NVIDIA, Eden AI (account-scoped names).
5. Tailscale join approval (Daniel), then Wi-Fi/GPS/Bluetooth.
6. Probe new chain seams free-public-first, one family at a time.
