# API Tier 20 hunt MAP — 2026-12-16 (Wave 14)

Base: `a237276`. Hunt + seam prep only, following the Tier
15/16/17/18/19 pattern. Nothing is wired by this lane: no
fetcher, no parser, no panel leg, no signup, no key, no
account, no LIVE claim. Every candidate is `NOT_CONNECTED`
with health `UNMEASURED` (no LOAD has measured them; never a
zero count).

Catalog: `packages/knowledge-data/src/api-tier20-candidates.ts`.
Seam prep: `packages/knowledge-data/src/api-tier20-seam.ts`
(one seam per candidate, `fetcher: null`, `panelLeg: null`,
`metadataHome: 'candidate-catalog-only'`,
`keyStoredCountsAsConnected: false`, ordered wiring gate).
Pinned by `scripts/api-tier20-candidates-test.mjs` and
`scripts/api-tier20-seam-test.mjs`.

## Counts — derived, never asserted

Current panel counts are derived in `api-tier-metadata.ts`
(keyless = reduce over Tiers 1–14, keyed = `KEYED_SEAMS.length`)
and are not re-asserted as literals in the Tier 20 modules.
Measured census at this base: 84 keyless + 7 keyed seams
separate, unchanged by this lane; Tier 15–20 candidates (6
each) are all outside every count. The seam preview is derived
arithmetic on paper: wiring Tier 20 alone against the current
derived keyless count would net its non-duplicate candidates
(84 → 90 at this census). That is not a current count, and no
combined Tier 15 + 16 + 17 + 18 + 19 + 20 total is previewed —
wiring order is a future authorized choice.

KEY STORED is not CONNECTED: no candidate needs a key, none
was requested or stored, and a stored key or token would never
move a seam out of `NOT_CONNECTED` by itself. Where a provider
also offers optional registered/keyed access upstream
(Semantic Scholar API key, Launch Library higher Patreon
rates), this catalog sends no key or token and stops rather
than signing up or paying.

## Candidates (official docs checked 2026-12-16)

Selection: free/no-key public APIs fitting existing panel
taxonomy lanes, disjoint by id and name from the keyless
providers, keyed seams, and Tier 15–19 candidates. Limits
UNKNOWN unless official docs state a number. No live probe
was made for this catalog. Le Système Solaire was checked and
excluded: its docs now state a mandatory bearer token, so it
is not keyless.

| Candidate | Lane | Endpoint shape | Docs / limit truth |
|---|---|---|---|
| PoetryDB title lookup | CULTURE | `poetrydb.org/title/{title}/title,author,linecount` | Official README: path-shaped author/title/lines/linecount queries, no key; output fields pinned, full-text lines + catalogue listings never fetched; limit UNKNOWN |
| Launch Library 2 upcoming | SPACE | `ll.thespacedevs.com/2.3.0/launches/upcoming/?format=json&limit=5&mode=list` | Official LL2 docs: list/normal/detailed modes, limit max 100; 15 non-authenticated requests/hour stated, higher Patreon rates never used |
| Semantic Scholar paper search | SCHOLARLY | `api.semanticscholar.org/graph/v1/paper/search?query=&limit=5&fields=title,year,externalIds` | Official tutorial: Graph API search, unauthenticated users share one pool and may be throttled; narrow fields, author identity dropped, citations never a score |
| Maven Central artifact search | DEV | `search.maven.org/solrsearch/select?q=g:{groupId}+AND+a:{artifactId}&rows=5&wt=json` | Official Sonatype search API docs: Solr field queries, no key for search; CORS UNMEASURED, reported absent — may stay unwired; limit UNKNOWN |
| Nominatim place search | GEO | `nominatim.openstreetmap.org/search?q=&format=jsonv2&limit=5` | Official usage policy: free/no key, absolute max 1 request/second whole-app, Referer/User-Agent identification, attribution, cache, no autocomplete/systematic queries |
| DataUSA population cube | MACRO | `api.datausa.io/tesseract/data.jsonrecords?cube=acs_yg_total_population_1&drilldowns=Nation,Year&measures=Population&time=year.latest` | Official DataUSA docs: Tesseract cube/drilldown/measure JSON, no key; Year drilldown mandatory shape (omitting time can sum across years); limit UNKNOWN |

Duplicate audit: no exact duplicate of a wired capability.
Same-family neighbours are named in each candidate's docsNote
(Open Library/Internet Archive/Openverse/museums,
ISS/CelesTrak/JPL/Exoplanet TAP, OpenAlex/Crossref/Europe
PMC/INSPIRE/OpenCitations, npm/PyPI/RubyGems/crates.io,
geocoding/Photon/REST Countries/LocationIQ, ECB/World
Bank/DBnomics/Bank of Canada/BIS/OECD) and never silently
double-counted.

## Wiring gate (future authorized wave only)

Authorize → keyless probe with Origin header (429 = hard stop,
no retry, no signup, no key) → governed fetcher + parser
(identity/score fields dropped, UNKNOWN never zero) →
fetch-on-demand panel leg with provenance → metadata move +
derived counts updated in the same commit → tier/panel/health
checkers green before any LIVE claim. Maven Central CORS and
the Nominatim policy cap may honestly keep those two seams
unwired after probing.
