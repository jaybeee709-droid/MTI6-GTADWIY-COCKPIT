# API Tier 9 + DEX practice evidence depth + bot discovery lanes (2026-12-13)

Base development `8a6bbda`; main untouched; PR #1 no merge.
Screens first: Tier 9 cards mount in the existing ApiTierPanel
(fetch-on-LOAD), evidence depth mounts in DexPracticePanel
(all 58 workspace details).

## Counts — never conflated

- Governed keyless panel: tiers 1–8 = **48** → tier 9 = **54**.
- Provider registry 89 / 81 wired is a different surface.
- DEX workspaces 58 (51 live + 7 structured, modes 31, bots
  58/58) unchanged by this package.

## Tier 9 providers (all FREE_WITH_LIMITS, NONE_REQUIRED, probed 2026-12-13)

| id | leg | lane |
|---|---|---|
| near-mainnet-status | FastNear public RPC `/status` | CHAIN_OBSERVATION |
| cosmos-hub-node-info | cosmos.directory REST node_info | CHAIN_OBSERVATION |
| europepmc-search | EBI Europe PMC lite search | SCHOLARLY |
| datacite-dois | DataCite DOI search | SCHOLARLY |
| cloudflare-doh | Cloudflare DoH via gateway `dns.lookup` | DNS_IDENTITY |
| rdap-verisign-domain | Verisign RDAP (.com/.net only) | DOMAIN_IDENTITY |

Exact cost class FREE_WITH_LIMITS for all six; exact limits
UNKNOWN from probe (no rate-limit headers), never assumed
unlimited, never blanket "FREE KEYLESS". Fallback is the
governor: STALE-labelled last-known or NO_DATA. DoH chain is
gateway → NO_DATA (upstream needs `application/dns-json`
Accept; browser never calls it directly; gateway validates
hostname + A/AAAA/CNAME/MX/TXT against the fixed upstream).
RDAP other TLDs are NOT_CONFIGURED for this leg → NO_DATA.
Privacy fields dropped: NEAR keys/hashes, Cosmos node
id/moniker/build deps, Europe PMC authors, DataCite creators,
RDAP contact entities.

Excluded at probe (never wired/claimed): Semantic Scholar 429
(hard stop, not re-probed), Sui JSON-RPC deprecated (-32601),
THORChain Midgard connection closed (both hosts), NEAR
rpc.mainnet.near.org connection closed, MusicBrainz 503,
Library of Congress 503, catalog.data.gov 404, REST Countries
v3.1 deprecated, PyPI ~193 KB / crates.io >300 KB heavy
reserves, Open Brewery 403, Balancer timeout, Morpho 400,
iTunes commercial-catalogue reserve. Earlier exclusions
(OpenAlex/GDELT 429, Census key, SEC 403) not re-probed.
Lawful only: official/keyless endpoints, no CAPTCHA/ToS
bypass, no keys in code/chat.

## Bot discovery lanes

`src/bot-discovery-lanes.ts` maps Tier 9 onto CHAIN_OBSERVATION
/ SCHOLARLY / DOMAIN_IDENTITY / DNS_IDENTITY lanes with stated
hard stops, deterministic Tribe-principal assignments (STAR
commands, never a lane), governed RESOURCE proposals into the
existing candidate-discovery intake (UNVERIFIED, provenance +
actor required), and lane health from measured Observation
statuses only (NOT_FETCHED until a load measures them).
Discovery ≠ verification; DNS/RDAP is evidence, not identity
proof; nothing auto-connects.

## DEX practice evidence depth

`src/dex-practice-evidence.ts`: all 58 workspaces in registry
order (never ranked), distinct kinds/rungs recorded, outcome
counts, qualitative depth band (NO_EVIDENCE/THIN/DEVELOPING/
BROAD) + recency band, per-workspace unknown tally, remaining
scheduled tasks, gap-only list, ladder violations surfaced.
No score/winrate/ranking/return. Ladder caps at PREPARE;
EXECUTE does not exist; execution DISABLED.

## Verification

Standalone (this staging): direct Tier 9 legs LIVE against
probed endpoints (NEAR, Cosmos, Europe PMC, DataCite, RDAP;
RDAP .org correctly NO_DATA), parser checks 9/9, gateway
handler + test syntax OK. Repo verification (tsc/build/smoke
88 + the two new contract tests) runs at sequential
integration — see INTEGRATION.md. No fake connectivity or
activity is claimed anywhere in this package.
