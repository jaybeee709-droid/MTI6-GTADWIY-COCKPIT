# Lanes 13–16 — discovery consumers + provider triage (Dec 27, 2026)

Base: `origin/development` `6e831e7`. Main frozen (`f785c45`),
PR #1 HOLD, execution DISABLED, money OWNER_ONLY. No push/commit
in this lane; integrator owns landing. No accounts, keys,
credits, bulk scraping, or live fetch: parsers take
caller-supplied text/JSON and every network step is a named,
unexecuted plan (429 = hard stop when a future wave runs one).

## Audit of the existing 760 (before building)

`providerRegistryCounts()` at this base computes **760 unique
seed providers, 1,340 shortfall to 2,100**, matching
`docs/FILL-EVERYTHING-2100-2026-12-26.md`. Breakdowns sum:
FALLBACK 199 + COMPLEMENT 561 = 760; free classes sum to 760
(UNKNOWN_TRIAGE 194, KEYLESS_CANDIDATE 221, SELF_HOSTED_FREE
180, KEYLESS_VERIFIED 25, rest smaller). Already present, so
not duplicated: `Transitland`, `Transitland public datasets`,
`Geofabrik`, `NASA Earthdata`, `NASA Earthdata Search`; the
discovery registry already lists Transitland Atlas, NASA
Earthdata/CMR and Geofabrik as NOT_CONNECTED catalogs, and the
2,100 registry already names public-apis and APIs.guru as
import lanes. Lanes 13–16 build the missing consumers/triage
for those named lanes and add **zero** provider rows.

## Lane 13 — Transitland Atlas (`src/lanes13-16-transitland-atlas.ts`)

Pure DMFR parser: feeds (onestop `f-` id, spec, static/realtime
URLs, licence stanza, authorization stanza) and operators
(nested + top-level, `o-` id), deduped by onestop id and
against the 760 by operator name. Feed classes sum to total:
VERIFIED_FREE_CANDIDATE only with licence evidence
(spdx/url) + no authorization + https URL +
use_without_attribution=yes; ATTRIBUTION_REQUIRED when =no;
NEEDS_KEY_OR_ACCOUNT when an authorization type is present
(credentials never in DMFR); UNKNOWN_TRIAGE when licence or
attribution terms are missing/unknown; REJECTED_INVALID;
DUPLICATE. Atlas data is CC-BY 4.0 (attribution link); feed
contents keep each operator's licence. Hosted REST plan names
`TRANSITLAND_API_KEY` by name only (KEY STORED != CONNECTED,
existing seam stays NOT_CONNECTED); quota UNKNOWN, not
restated from third-party summaries.

## Lane 14 — NASA CMR + Geofabrik (`src/lanes13-16-nasa-cmr-geofabrik.ts`)

CMR: bounded search-URL plan (collections/granules `.json`,
page_size capped at 100) + parser for `feed.entry[]`
(concept id, short name, version, provider, time range,
download/browse links, cloud-hosted). Search/discovery is
KEYLESS_VERIFIED; granule download is FREE_ACCOUNT_LOGIN
(Earthdata Login, owner step, not done) or UNKNOWN_TRIAGE
when restricted/EULA-marked; licence is recorded as the CC0
catalog default, explicitly not per-collection proof.
Total hits come only from a caller-supplied CMR-Hits header,
else UNKNOWN. Freshness HISTORICAL, never live.
Geofabrik: parser for `index-v1-nogeom.json` (id, parent,
name, ISO codes, format URLs; internal full-metadata URLs
excluded as login-gated), parent-chain resolver, orphan/
duplicate/rejected counts. Access FREE_DOWNLOAD_VERIFIED,
licence ODbL 1.0 attribution/share-alike, freshness
DELAYED_DAILY, extract size UNKNOWN (not in the index, never
invented). Collections/granules/regions are discovery units,
not providers — they do not inflate the 760 → 2,100 count.

## Lanes 15–16 — public-apis + APIs.guru triage

Shared core (`src/lanes13-16-triage-core.ts`): seed-760 dedupe
by normalized name; `assessEvidence()` is the only path to
VERIFIED_FREE and requires licence + quota + cost + auth,
each with source URL and check date. Partial/no evidence
stays UNKNOWN_TRIAGE; paid cost → NOT_FREE_OR_PAID;
approval-gated auth → NEEDS_KEY_OR_ACCOUNT.
Lane 15 parses the public-apis README tables (category, Auth,
HTTPS, CORS as list-reported values); licence/quota/cost start
UNKNOWN_TRIAGE for every row — the list calling itself free
is not per-provider evidence. Lane 16 parses APIs.guru
`list.json`, collapsing `provider.domain[:service]` keys to
distinct provider domains (APIs ≠ providers ≠ endpoints;
endpoints UNKNOWN, never derived), cross-checks
`providers.json`, and treats a licence named in spec info as
partial evidence only. Both count in-seed-760, duplicates and
the excluded provider separately; `verifiedFree: 0` and
`countsToward2100Now: false` on every imported row until
evidence passes. Plans prefer small indexes first
(metrics/providers, one README); no bulk spec/provider crawl.

## Verification

`scripts/lanes13-16-test.mjs` (fixtures only): seed = 760 and
shortfall arithmetic, evidence gate (none/partial/complete/
paid/approval), all six Atlas feed classes summing, operator
dedupe vs 760, CMR/Geofabrik counts summing with
duplicate/rejected/orphan rows, public-apis auth/HTTPS/dedupe
sums, APIs.guru key→provider collapse and cross-check sums,
execution disabled everywhere. Targeted only; full suite and
hosted CI are the integrator's step after landing.
