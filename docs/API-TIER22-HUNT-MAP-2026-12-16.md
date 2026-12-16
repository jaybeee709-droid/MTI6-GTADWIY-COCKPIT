# API Tier 22 Hunt Map — 2026-12-16 (Wave 28)

Candidate catalog + NOT_CONNECTED seam prep only, following
the Tier 15–21 pattern. Nothing is wired: no fetcher, no
parser, no panel leg, no LIVE claim, health UNMEASURED.
Panel counts are derived in `api-tier-metadata.ts` and
unchanged (84 keyless + 7 keyed seams); Tier 22 candidates
sit outside every count.

## Candidates (6, all NOT_CONNECTED / UNMEASURED)

1. USGS Earthquake Catalog — event search (DISASTER)
2. Open-Meteo — point forecast (WEATHER)
3. Frankfurter — FX reference rates (MACRO)
4. OpenStreetMap Overpass — bounded amenity query (GEO)
5. Open Brewery DB — brewery search (CULTURE)
6. Free Dictionary API — word lookup (CULTURE)

## Honesty delta

Official docs were NOT re-checked for this catalog, so every
candidate is UNVERIFIED with `docsCheckedAt:
NOT_CHECKED_THIS_WAVE` — no DOCS_VERIFIED claim is borrowed
from an earlier wave, and limits are UNKNOWN for all six
(UNKNOWN is never unlimited). The wiring gate therefore
starts with docs verification before any keyless probe.
Browser risks recorded, not hidden: Overpass is a heavy
shared service needing bounded queries and may honestly stay
unwired; Frankfurter rates are reference observation only,
never a tradable quote or return figure.

Disjointness is pinned against keyless/keyed/Tier 15–21 in
the checker — a collision is a rename, never a silent
double-count.

KEY STORED is not CONNECTED: no key is needed, held, or
requested for these seams, and a stored key would never move
one out of NOT_CONNECTED. No signups, accounts, or probe
calls were made. DeepSeek remains excluded from every tier
and role.

## Verification

`scripts/api-tier22-candidates-test.mjs` +
`scripts/api-tier22-seam-test.mjs`: exact ids, disjointness,
derived counts, UNVERIFIED pin, seam nulls, tamper controls.
