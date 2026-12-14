# API Tier 10 + Keyed Seams — 2026-12-14 (Lane 4)

Base: development 59e9ac8. Panel count 54 -> 60 governed keyless
providers (not the 89-provider registry / 81-wired count).

## Tier 10 keyless (all live-probed 2026-12-14, HTTP 200 + CORS)

| Provider | Endpoint | Cost class |
|---|---|---|
| Algorand AlgoNode status | mainnet-api.algonode.cloud/v2/status | FREE_WITH_LIMITS, limit UNKNOWN |
| Arweave network info | arweave.net/info | FREE_WITH_LIMITS, limit UNKNOWN |
| UniProt protein search | rest.uniprot.org/uniprotkb/search | FREE_WITH_LIMITS, limit UNKNOWN |
| Hacker News search | hn.algolia.com/api/v1/search | FREE_WITH_LIMITS, limit UNKNOWN |
| Cleveland Museum Open Access | openaccess-api.clevelandart.org/api/artworks | FREE_WITH_LIMITS, limit UNKNOWN |
| ISS position | api.wheretheiss.at/v1/satellites/25544 | FREE_WITH_LIMITS, limit UNKNOWN |

Probed and excluded (never wired, never claimed): Launch Library 2
(429 throttled — hard stop, no retry), Cardano Koios + WHO GHO
(200, no CORS header), Met Museum v1 search (410 retired; v1.1
IDs-only reserve), UK Police street crime (~1.8 MB heavy reserve),
DBLP (202 bot wall), Art Institute + Gutendex (connection failed),
RxNorm (~37 KB reserve). Clean reserves not selected: USGS water
services, Zippopotam.

Privacy drops: Arweave hashes, UniProt sequence/lineage, HN author
handles, Cleveland biographies/provenance/images.

## Keyed seams (CLIENT -> MTI6 PROXY -> Netlify env secret -> PROVIDER)

Gateway legs already existed server-side for all seven; this lane
added the four missing client legs (LI.FI, Relay, OpenAQ, NASA
FIRMS), the KEYED_SEAMS registry, gateway.status configured-state
surfacing, and the panel section. CMC / Helius / LocationIQ client
legs already existed and are referenced, not duplicated.

| Seam | Gateway action | Env var to place | State until placed |
|---|---|---|---|
| LI.FI (quote-only) | lifi.quote | MTI6_LIFI_API_KEY | NOT_CONFIGURED |
| Relay (quote-only) | relay.quote | MTI6_RELAY_API_KEY | NOT_CONFIGURED |
| OpenAQ | openaq.locations | MTI6_OPENAQ_API_KEY | NOT_CONFIGURED |
| NASA FIRMS | nasa.firmsArea | MTI6_NASA_FIRMS_MAP_KEY | NOT_CONFIGURED |
| CoinMarketCap | cmc.* | MTI6_CMC_API_KEY | NOT_CONFIGURED |
| Helius | solana.* | MTI6_HELIUS_API_KEY | DATA_UNAVAILABLE |
| LocationIQ | geo.geocode | MTI6_LOCATIONIQ_KEY | NOT_CONFIGURED (fresh token needed; two revoked 2026-12-11) |

All FREE_KEY_REQUIRED, exact limits UNKNOWN until the placed key's
plan is known. No signups, no key fetching, no keys in code/git/
chat. Quote-only wall: LI.FI transactionRequest and Relay steps
are dropped at the gateway; client seams refuse recipient fields
and need a public pricing address (none on record — panel does
not fetch those two). NOT_CONFIGURED is an answered state naming
the env var, never NO_DATA confusion, never zero.

## Verification

Run Dec 14, 2026 in lane worktree on base 59e9ac8 (clean `npm ci`, 800 packages):

- `tsc --noEmit` exit 0
- `npm run build` exit 0 (precache 18 entries, 5948.20 KiB)
- route smoke: 88/88 checks passed
- `scripts/api-tier10-test.mjs`: 32/32 passed
- `scripts/keyed-seams-test.mjs`: 26/26 passed
- `scripts/api-tier9-test.mjs` (regression): 41/41 passed
