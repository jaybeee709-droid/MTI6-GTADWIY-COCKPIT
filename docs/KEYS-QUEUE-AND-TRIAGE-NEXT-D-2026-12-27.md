# Keys queue + provider triage — Lane D, Dec 27, 2026

Base: development `f817772` per parent (supersedes the
`07cd126` queue below in history); main frozen, PR #1 HOLD,
production untouched, execution DISABLED. Preparation only:
no account, key value, credit, card, browser, or push in
this lane. Browser key work is parent-only, one secure card
at a time; the integrator pushes. Env **names only**.

Presence census (read-only): Deploy Preview
`POST /api/mti6 {"action":"gateway.status"}` answered
2026-12-27T14:39:28Z, HTTP 200, booleans only:
**81 present + 11 absent = 92 providers.** Absent:
`relay, finnhubWsRelay, serpapi, arrowspace, coinbase,
assemblyai, mapbox, nvidia, nyt, ridb, tomtom`.
Presence is not validity/connection: `anam` is present
yet AUTH_REJECTED on the dated 2026-12-27 catalog probe;
`locationiq`/`cesium` present with validity/production
caveats below. `gateway.status` probes no upstream.

## 1. Keys queue — exact next-card order for parent

Module: `src/keys-queue-next-d-1227.ts`
(`KEYS_QUEUE_NEXT_D`, `KEYS_QUEUE_PRESENCE_CENSUS`);
panel: `ProviderRegistry2100Panel`. A card is retired
(done, skipped, or blocked) before the next is shown.
Email-only-or-skip: card/payment/phone/ID demands beyond
the named Daniel tap stop that entry, move to the next.
Common stops: card/payment; phone/ID beyond the named tap;
key value through chat/email/code; 429/402 hard stop.
After placement: presence boolean by env name, then
exactly one dated read probe. KEY_STORED != connected.

Cards 1-10, in this exact order:

| # | Provider | State / presence | Env name(s) | Free terms / gate | Fallback |
|---|---|---|---|---|---|
| 1 | Anam | AUTH_REJECTED / true | `MTI6_ANAM_API_KEY` | Existing acct, metered minutes; re-copy dashboard-to-Netlify, no session/credits | Simli/Tavus, local avatar |
| 2 | Mapbox | NOT_CONFIGURED / false | `MTI6_MAPBOX_PUBLIC_TOKEN` | Existing public pk only (sk/tk refused); temporary/no-store, permanent charges | Geoapify, OSM, NO_DATA |
| 3 | AssemblyAI | NOT_CONNECTED / false | `MTI6_ASSEMBLYAI_API_KEY` | Existing key paste (magic-link tap); quota UNKNOWN in code, verify, no upgrade | NO_DATA |
| 4 | TomTom Traffic | NOT_CONFIGURED / false | `MTI6_TOMTOM_API_KEY` | Free signup, quota UNKNOWN in code; email-only-or-skip | OSRM no traffic, NO_DATA |
| 5 | Relay | BLOCKED_HUMAN_CHECKBOX / false | `MTI6_RELAY_API_KEY` | Keyless public quote, app key optional; Daniel checkbox, quote only | LI.FI quote, NO_DATA |
| 6 | NVIDIA | BLOCKED_PHONE / false | `MTI6_NVIDIA_API_KEY` | Prototype; cloud can burn paid credits; phone-skip unless Daniel directs | Groq primary |
| 7 | SerpApi | BLOCKED_PHONE / false | `MTI6_SERPAPI_API_KEY` (+alias `MTI6_SERPAPI_KEY`) | Free 250/mo; phone-skip; guard budget 0 parked, unpark ruling before probe | NO_DATA |
| 8 | RIDB | BLOCKED_PHONE / false | `MTI6_RIDB_API_KEY` | Free key, signup needs phone; phone-skip unless Daniel directs | NPS parks, NO_DATA |
| 9 | Finnhub WS relay | NOT_CONFIGURED / false | `MTI6_WS_RELAY_TOKEN`, `MTI6_WS_RELAY_URL` | Deploy `services/ws-relay`; Railway trial no-card on record, stop on card; Daniel GitHub-connect tap | finnhub.quote DELAYED |
| 10 | Tailscale | NOT_CONNECTED / unmeasured | none | Personal free plan; Daniel device-join tap, never silent; no env leg | Public legs only |

Named, **no card** (code/ruling/approval first, or skip):

| # | Provider | State / presence | Env name(s) | Why no card / stop | Fallback |
|---|---|---|---|---|---|
| 11 | Coinbase CDP | NOT_CONFIGURED / false | `MTI6_COINBASE_CDP_API_KEY_NAME`, `MTI6_COINBASE_CDP_API_PRIVATE_KEY` (+`COINBASE_CDP_*` aliases, `MTI6_COINBASE_PORTFOLIO_UUID`, `MTI6_COINBASE_VIEW_ONLY` + aliases) | Existence UNVERIFIED, KYC/ID/phone Daniel-only, owner-proof wiring missing in dispatch (zero upstream by design); ruling + code first, view-only only | Fail-closed NO_DATA |
| 12 | ArrowSpace | NOT_CONFIGURED / false | none | No key/account; offline index artifact not loaded — code/artifact step | Existing search, NO_DATA |
| 13 | Socket (Bungee) | REQUEST_ACCESS / unmeasured | `MTI6_SOCKET_API_KEY` (proposed, not read) | Affiliate approval first; no handler/probe/env read in code | LI.FI/Relay quote |
| 14 | Uphold | UNVERIFIED_EXISTENCE / unmeasured | none | No action/signup/account state; Daniel confirms existence first; KYC Daniel-only | NO_DATA |
| 15 | LocationIQ | VALIDITY_UNVERIFIED / true | `MTI6_LOCATIONIQ_KEY` | Earlier token revoked, current validity unverified; card only if dated geo probe naming its leg fails AUTH; never reuse revoked | Geoapify, NO_DATA |
| 16 | Cesium production | PRODUCTION_GATED / true (preview) | `MTI6_CESIUM_ION_TOKEN` | Preview-restricted token present; production token NOT_CONFIGURED, needs Daniel specific production yes | 2D/OSM, 3D NO_DATA |
| 17 | NewsAPI.org | SKIP_NOT_FREE / unmeasured | none | Free dev-only, 24h delay; do not sign up/wire | Guardian/GNews/RSS |
| 18 | Dune | SKIP_NOT_FREE / unmeasured | none | Free view-only; trial needs card then charges — never start | RPC reads, NO_DATA |
| 19 | NYT | CLOSED_DO_NOT_RETRY / false | `MTI6_NYT_API_KEY` | Registrations closed, no account; **do not retry, no card ever** | Guardian/GNews, NO_DATA |

Counts: 19 entries = 10 cards + 9 no-card; presence
false 11 (all gateway-absent keys queued), true 3
(Anam/LocationIQ/Cesium-preview), unmeasured 5
(no gateway provider). Every other census leg is either
presence-true in gateway.status (81) or keyless/internal;
no other NOT_CONFIGURED/key-needed gateway leg exists in
the 2026-12-27 census. OSM contact (`MTI6_OSM_CONTACT`)
measures present via `openstreetmap=true`, not queued.

## 2. Provider triage toward 2,100

Seed before: **763 unique + 1,337 shortfall = 2,100.**
Added **24 deduped providers** (normalized-id dedupe vs the
763 in `add()`), each checked 2026-12-27 against official
docs/repos only, with name, one-sentence function,
connection method, free class, lane, and
fallback-or-complement relation in
`VERIFIED_ADDITIONS_2026_12_27`
(`src/provider-registry-2100.ts`, evidence URL in `source`).

Seed after: **794 unique + 1,306 shortfall = 2,100.**
Relations: FALLBACK 202 + COMPLEMENT 585 = 794.
Free classes sum to 794: UNKNOWN_TRIAGE 197 (unchanged,
never claimed free), KEYLESS_CANDIDATE 221,
SELF_HOSTED_FREE 180, KEYLESS_VERIFIED 48 (25 + 23),
FREE_REGISTRATION_KEY_STORED 50,
FREE_REGISTRATION_CANDIDATE 46 (45 + 1), APPROVAL_GATED 12,
NEEDS_BRIDGE_OR_HUB 9, LOCAL_DEVICE 8, FREE_ACCOUNT_EMBED 7,
DEAD_OR_SKIP 5, OWNER_RULING 4.

Evidence classes: **23 KEYLESS_VERIFIED** (official docs
state no key/auth for reads, quota/terms recorded in the
connection method) + **1 FREE_REGISTRATION_CANDIDATE**
(REST Countries: official docs now require a key, free plan
1,000 requests/month — not keyless, not connected).
Listing connects nothing and creates no account; the
73 awesome-selfhosted candidates remain UNKNOWN_TRIAGE
(projection only: 794 + 73 = 867, projected shortfall
1,240; 860 + 1,240 = 2,100).

Added (relation in brackets; FALLBACK names its group):
PokeAPI, MusicBrainz, The Metropolitan Museum of Art,
Art Institute of Chicago, openFDA, Open Food Facts,
REST Countries, Openverse, ClinicalTrials.gov,
Federal Register, UniProt, Ensembl, Eurostat,
GeoNet [FALLBACK earthquake-feeds], Hacker News,
Stack Exchange, npm Registry, PyPI, TVmaze, Datamuse
(key required from early 2027 per official notice),
Open Brewery DB, NHTSA vPIC,
MET Norway [FALLBACK weather-forecast],
Bright Sky [FALLBACK weather-forecast].
All others COMPLEMENT. Evidence URLs are recorded per row
in the registry `source` field.

Also fixed stale count validators that froze the seed at
760 (already failing at 763): `lanes21-30` validator/test
and the lane-D triage module/test/doc counts now use the
computed 794/1,306. Panel
(`ProviderRegistry2100Panel`) shows the additions and the
keys queue order.

## Tests

`scripts/keys-queue-next-d-test.mjs` (new, auto-discovered),
`scripts/provider-triage-lane-d-test.mjs`,
`scripts/lanes21-30-test.mjs`, `scripts/fill-everything-test.mjs`,
plus `tsc --noEmit` and build. Results in the lane report;
no push from this lane.
