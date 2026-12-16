# API Tier 18 hunt MAP — 2026-12-15 (Wave 6)

Base: `e2056f6`. Hunt + seam prep only, following the Tier
15/16/17 pattern. Nothing is wired by this lane: no fetcher,
no parser, no panel leg, no signup, no key, no account, no
LIVE claim. Every candidate is `NOT_CONNECTED` with health
`UNMEASURED` (no LOAD has measured them; never a zero count).

Catalog: `packages/knowledge-data/src/api-tier18-candidates.ts`.
Seam prep: `packages/knowledge-data/src/api-tier18-seam.ts`
(one seam per candidate, `fetcher: null`, `panelLeg: null`,
`metadataHome: 'candidate-catalog-only'`,
`keyStoredCountsAsConnected: false`, ordered wiring gate).
Pinned by `scripts/api-tier18-candidates-test.mjs` and
`scripts/api-tier18-seam-test.mjs`.

## Counts — derived, never asserted

Current panel counts are derived in
`api-tier-metadata.ts` (keyless = reduce over Tiers 1–14,
keyed = `KEYED_SEAMS.length`) and are not re-asserted as
literals in the Tier 18 modules. Measured census at this
base: 84 keyless + 7 keyed seams separate; Tier 15
candidates (6, one duplicate), Tier 16 candidates (6, no
exact duplicate), Tier 17 candidates (6, no exact duplicate)
and Tier 18 candidates (6, no exact duplicate) are all
outside every count. The seam preview is derived arithmetic
on paper: wiring Tier 18 alone against the current derived
keyless count would net its non-duplicate candidates
(84 → 90 at this census). That is not a current count, and
no combined Tier 15 + 16 + 17 + 18 total is previewed —
wiring order is a future authorized choice, and the Tier 15
Blockstream duplicate rule (89 as-is, 90 only if replaced)
still stands on its own.

KEY STORED is not CONNECTED: no candidate needs a key, none
was requested or stored, and a stored key or token would
never move a seam out of `NOT_CONNECTED` by itself. Where a
provider also offers keyed write operations upstream
(RubyGems) or a neighbouring keyed seam exists (LocationIQ),
this catalog sends no key and stops rather than signing up.

## Candidates (official docs checked 2026-12-15)

Selection: free/no-key public APIs fitting existing panel
taxonomy lanes, disjoint by id and name from the keyless
providers, keyed seams, and Tier 15/16/17 candidates. Limits
UNKNOWN unless official docs state a number. No live probe
was made for this catalog.

| Candidate | Lane | Endpoint shape | Docs / limit truth |
|---|---|---|---|
| Wikimedia Commons file search (MediaWiki Action API) | CULTURE | `commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=5&…&origin=*` | Official MediaWiki docs: unauthenticated cross-site requests with `origin=*`, processed logged out; licence extmetadata carried per file, never assumed public domain; limit UNKNOWN |
| JPL Horizons observer ephemeris (API v1.3) | SPACE | `ssd.jpl.nasa.gov/api/horizons.api?format=json&COMMAND='{id}'&MAKE_EPHEM='YES'&…` | Official Horizons docs v1.3 (2025 June): one numeric target, short window, optional `EMAIL_ADDR` never sent, ambiguous name = NO_DATA; CORS UNMEASURED until probe; limit UNKNOWN |
| INSPIRE-HEP literature search | SCHOLARLY | `inspirehep.net/api/literature?q=&size=5&fields=…` | Official INSPIRE REST docs: read-only GET, JSON default, 15 requests in a 5s window per IP; author identity/emails dropped, citation counts never a score |
| RubyGems.org gem metadata (API v1) | DEV | `rubygems.org/api/v1/gems/{gem}.json` | Official RubyGems guides: basic gem info unauthenticated, Authorization only for some (write/owned) calls — never requested; rate guideline 10 requests/second per IP |
| Photon place search (komoot public instance) | GEO | `photon.komoot.io/api/?q=&limit=5&lang=en` | Official Photon docs: public demo server, reasonable use, extensive usage throttled/banned, no availability guarantee; user-typed query only, OSM ODbL attribution; numeric limit UNKNOWN |
| Bank of Canada Valet observations | MACRO | `bankofcanada.ca/valet/observations/{series}/json?recent=5` | Official Valet OpenAPI spec: one series, recent capped, list/group catalogues never fetched; indicative averages as published, never a trading quote; limit UNKNOWN |

Duplicate audit: no exact duplicate of a wired capability.
Same-family neighbours are named in each candidate's
`docsNote` (Wikimedia pageviews/Wikidata/museums, JPL CAD /
CelesTrak / ISS, Crossref/Europe PMC/DataCite/DOAJ/PubMed /
OpenCitations, npm/GitHub/PyPI, Open-Meteo geocoding /
Zippopotam / LocationIQ, ECB/BIS/OECD/World Bank/Eurostat)
so a future wave cannot silently double-count them.

## Future wiring gate (per candidate, in order)

Daniel authorizes the wave → re-probe keyless with Origin
header (429 = hard stop, no retry, no signup, no key) →
governed fetcher + parser in a new `src/live-data-tier18.ts`
(identity/score fields dropped, UNKNOWN never zero,
answered-empty is a value where the source defines it) →
fetch-on-demand `ApiTierPanel` leg with ProvenanceChip
(nothing fetches on mount; health UNMEASURED until a LOAD
measures it) → metadata moved into `api-tier-metadata.ts`
with derived counts updated honestly in the same commit →
tier test + panel-truth + health-honesty checkers green
before any LIVE claim.

## Hunt exclusions (not candidates)

- Library of Congress search and arXiv query: earlier-wave
  probes found blocked / no-CORS responses; not re-carried
  (INSPIRE-HEP is a different scholarly source, not an arXiv
  proxy claim).
- crt.sh certificate search: no official API documentation
  surface was verified and suffix queries return heavy,
  unbounded payloads; not carried as DOCS_VERIFIED.
- Gutendex: earlier connection failures / 503-timeout
  exclusions stand; not re-probed.
- Frankfurter FX: already wired outside the tiers; not
  double-counted as a macro candidate.
- Earlier-wave exclusions stand and were not re-probed:
  429 hard stops (Launch Library, OpenAlex, GDELT, Semantic
  Scholar), key-required (ACS, Beaconcha.in, CourtListener),
  no-CORS / identifying-User-Agent proxy-only (MET Norway,
  Bluesky, Jolpica F1, Zenodo, IMF DataMapper), heavy
  payloads (CityBikes, UK Police), privacy (ORCID), and the
  Tier 16/17 hunt exclusions (AlphaFold unverified, ChEMBL
  500, exchange market data already wired, USAspending, SMHI
  docs 404, WHO GHO proxy-only).

Preserved: main / PR #1 untouched, no push, no secrets,
execution disabled, DeepSeek excluded.
