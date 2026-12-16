# API Tier 19 hunt MAP — 2026-12-15 (Wave 10)

Base: `f31e08d`. Hunt + seam prep only, following the Tier
15/16/17/18 pattern. Nothing is wired by this lane: no fetcher,
no parser, no panel leg, no signup, no key, no account, no
LIVE claim. Every candidate is `NOT_CONNECTED` with health
`UNMEASURED` (no LOAD has measured them; never a zero count).

Catalog: `packages/knowledge-data/src/api-tier19-candidates.ts`.
Seam prep: `packages/knowledge-data/src/api-tier19-seam.ts`
(one seam per candidate, `fetcher: null`, `panelLeg: null`,
`metadataHome: 'candidate-catalog-only'`,
`keyStoredCountsAsConnected: false`, ordered wiring gate).
Pinned by `scripts/api-tier19-candidates-test.mjs` and
`scripts/api-tier19-seam-test.mjs`.

## Counts — derived, never asserted

Current panel counts are derived in `api-tier-metadata.ts`
(keyless = reduce over Tiers 1–14, keyed = `KEYED_SEAMS.length`)
and are not re-asserted as literals in the Tier 19 modules.
Measured census at this base: 84 keyless + 7 keyed seams
separate, unchanged by this lane; Tier 15–19 candidates (6
each) are all outside every count. The seam preview is derived
arithmetic on paper: wiring Tier 19 alone against the current
derived keyless count would net its non-duplicate candidates
(84 → 90 at this census). That is not a current count, and no
combined Tier 15 + 16 + 17 + 18 + 19 total is previewed —
wiring order is a future authorized choice.

KEY STORED is not CONNECTED: no candidate needs a key, none
was requested or stored, and a stored key or token would never
move a seam out of `NOT_CONNECTED` by itself. Where a provider
also offers optional registered/keyed access upstream
(Openverse OAuth2, OpenAlex free key), this catalog sends no
key, no mailto identity, and stops rather than signing up.

## Candidates (official docs checked 2026-12-15)

Selection: free/no-key public APIs fitting existing panel
taxonomy lanes, disjoint by id and name from the keyless
providers, keyed seams, and Tier 15–18 candidates. Limits
UNKNOWN unless official docs state a number. No live probe
was made for this catalog.

| Candidate | Lane | Endpoint shape | Docs / limit truth |
|---|---|---|---|
| Openverse image search (API v1) | CULTURE | `api.openverse.org/v1/images/?q=&page_size=5` | Official Openverse docs: anonymous + registered access, licence/attribution per result, never assumed public domain; anonymous 20/min burst, 200/day sustained |
| NASA Exoplanet Archive TAP | SPACE | `exoplanetarchive.ipac.caltech.edu/TAP/sync?query=select+top+5+…+from+pscomppars&format=json` | Official TAP docs: synchronous ADQL, one composite row per planet in pscomppars, TOP 5 + named columns only; CORS UNMEASURED, reported absent — may stay unwired; limit UNKNOWN |
| OpenAlex works search | SCHOLARLY | `api.openalex.org/works?search=&per_page=5&select=…` | Official OpenAlex reference: free, no key/account required; narrow select, author identity dropped, citations never a score; no-key budget below free-key budget |
| crates.io crate metadata (API v1) | DEV | `crates.io/api/v1/crates/{crate}` | Official data-access policy: max 1 request/second + identifying User-Agent — a browser fetch cannot set User-Agent, probe must settle it or seam stays unwired |
| REST Countries name lookup (v3.1) | GEO | `restcountries.com/v3.1/name/{name}?fields=…` | Official v3.1 docs: name search + fields filter, one user-typed name, /all never fetched, no PII sent; limit UNKNOWN |
| DBnomics series observations (v22) | MACRO | `api.db.nomics.world/v22/series/{provider}/{dataset}/{series}?observations=1&metadata=0` | Official Web API docs: focused provider/dataset/series subsets, not dataset downloads; mirrors can lag publisher, stamps travel; limit UNKNOWN |

Duplicate audit: no exact duplicate of a wired capability.
Same-family neighbours are named in each candidate's docsNote
(Wikimedia Commons, JPL/CelesTrak/NASA wired legs,
Crossref/Europe PMC/INSPIRE, npm/PyPI/RubyGems,
geocoding/Photon/LocationIQ, ECB/World Bank/Bank of
Canada/BIS/OECD) and never silently double-counted; DBnomics
mirrors of wired publishers are mirrors, not independent legs.

## Wiring gate (future authorized wave only)

Authorize → keyless probe with Origin header (429 = hard stop,
no retry, no signup, no key) → governed fetcher + parser
(identity/score fields dropped, UNKNOWN never zero) →
fetch-on-demand panel leg with provenance → metadata move +
derived counts updated in the same commit → tier/panel/health
checkers green before any LIVE claim. Exoplanet CORS and
crates.io User-Agent risks may honestly keep those two seams
unwired after probing.
