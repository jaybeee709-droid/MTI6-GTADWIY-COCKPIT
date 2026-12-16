# API Tier 21 Hunt Map — 2026-12-16 (Wave 18)

Candidate catalog + NOT_CONNECTED seam prep only, following the
Tier 15–19 pattern. Nothing is wired: no fetcher, no parser, no
panel leg, no LIVE claim, health UNMEASURED. Panel counts are
derived in `api-tier-metadata.ts` and unchanged (84 keyless +
7 keyed seams); Tier 21 candidates sit outside every count.

## Candidates (6, all NOT_CONNECTED / UNMEASURED)

1. Paleobiology Database — fossil taxon search (SCHOLARLY)
2. AlphaFold DB — predicted structure entry by UniProt accession (SCHOLARLY)
3. Reactome — biological pathway search (SCHOLARLY)
4. MusicBrainz — artist search (CULTURE)
5. Library of Congress — newspaper title search, JSON (CULTURE)
6. QuickGO — Gene Ontology term search (SCHOLARLY)

## Honesty delta

Official docs were NOT re-checked for this catalog, so every
candidate is UNVERIFIED with `docsCheckedAt:
NOT_CHECKED_THIS_WAVE` — no DOCS_VERIFIED claim is borrowed
from an earlier wave, and limits are UNKNOWN for all six
(UNKNOWN is never unlimited). The wiring gate therefore starts
with docs verification before any keyless probe. Browser risks
recorded, not hidden: MusicBrainz asks for a descriptive
User-Agent a browser fetch cannot set; Library of Congress
CORS is UNMEASURED after earlier blocked probes. Either may
honestly stay unwired.

Tier 20 is a parallel wave not in this base (a237276):
disjointness is pinned against keyless/keyed/Tier 15–19 here
and must be re-checked against Tier 20 at integration — a
collision is a rename, never a silent double-count.

KEY STORED is not CONNECTED: no key is needed, held, or
requested for these seams, and a stored key would never move
one out of NOT_CONNECTED. No signups, accounts, or probe calls
were made. DeepSeek remains excluded from every tier and role.

## Verification

`scripts/api-tier21-candidates-test.mjs` +
`scripts/api-tier21-seam-test.mjs`: exact ids, disjointness,
derived counts, UNVERIFIED pin, seam nulls, tamper controls.
