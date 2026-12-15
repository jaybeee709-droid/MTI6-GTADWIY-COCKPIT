# API Tier 15 wiring MAP — 2026-12-15 (Wave 2 C1)

Base: `036c1a6`. MAP + seam prep only. Nothing is wired by this
lane: no fetcher, no parser, no panel leg, no signup, no key,
no LIVE claim. Counts stay **84 keyless (Tiers 1–14 × 6) + 7
keyed seams separate**; the 6 Tier 15 candidates
(`packages/knowledge-data/src/api-tier15-candidates.ts`) stay
outside both, every one `NOT_CONNECTED`.

Seam prep lives in
`packages/knowledge-data/src/api-tier15-seam.ts`: one seam per
candidate with `fetcher: null`, `panelLeg: null`,
`metadataHome: 'candidate-catalog-only'`, the ordered wiring
gate, and the duplicate flag below. Pinned by
`scripts/api-tier15-seam-test.mjs`.

## ⚠️ Blockstream duplicate — do not wire as a new provider

Candidate `blockstream-esplora-btc-tip`
(`https://blockstream.info/api/blocks/tip/height`) duplicates
an already-wired capability:

- `fetchBitcoinTip` in `src/live-data-prices.ts` already calls
  that exact endpoint (Blockstream first, mempool.space
  fallback, identical tip-height semantics).
- The assigned-principal registry already carries id
  `blockstream-esplora`; `mining-sources` and
  `rpc-federation` (`bitcoin-esplora`) record the same
  endpoint; workspace live panels already render the tip.

Wiring it as a Tier 15 provider would double-count one
endpoint. The future wiring wave must choose, with Daniel's
authorization:

1. **Replace** it with a non-duplicate reserve (fresh docs
   check + keyless probe), keeping a six-provider wave:
   84 → **90** keyless.
2. **Drop** it (or reuse `fetchBitcoinTip` as a panel leg
   counting 0 new providers) and wire the other five:
   84 → **89** keyless.

Never 90 by counting Blockstream twice. The other five have
no exact duplicate: Met Museum is a different museum than
Cleveland (Tier 10); RxNorm terminology is not PubChem /
openFDA; USGS water values are not CO-OPS tides; OBIS /
WoRMS marine records are not GBIF / iNaturalist.

## Per-candidate wiring plan (future authorized wave only)

Common gate, in order, per candidate (also in the seam):
Daniel authorizes the wave → re-probe keyless with Origin
header (429 = hard stop, no retry, no signup, no key) →
governed fetcher + parser in a new `src/live-data-tier15.ts`
(identity/score fields dropped, UNKNOWN never zero,
answered-empty is a value) → fetch-on-demand `ApiTierPanel`
leg with ProvenanceChip (nothing fetches on mount) → metadata
moved into `api-tier-metadata.ts` with counts updated
honestly in the same commit → tier test + panel-truth +
health-honesty checkers green before any LIVE claim.

| Candidate | Endpoint shape | Parser / drop notes | Limit truth |
|---|---|---|---|
| Met Museum collection search v1.1 | `collectionapi.metmuseum.org/public/collection/v1.1/search?q=&limit=` (IDs only; bounded per-object GETs) | Object IDs only from search; cap per-object fetches; old v1 search retired 2026-10-01, never use | Docs state 80 req/s |
| RxNorm drug name lookup | `rxnav.nlm.nih.gov/REST/rxcui.json?name=` | Terminology metadata only; never clinical/dosing/interaction; optional UMLS key never requested or used | Exact keyless limit UNKNOWN |
| USGS Water instantaneous values | `waterservices.usgs.gov/nwis/iv/?format=json&sites=&parameterCd=00060&period=P1D` (explicit site only) | Provisional readings labelled; re-check early-2027 decommission/migration successor before wiring | Exact limit UNKNOWN |
| OBIS marine occurrences | `api.obis.org/v3/occurrence?scientificname=&size=` | Carry record licence + dataset provenance; counts are catalogue records, never population | Exact limit UNKNOWN |
| WoRMS marine taxonomy | `marinespecies.org/rest/AphiaRecordsByName/{name}?like=false&marine_only=true` | Taxonomic status as WoRMS reports it, never MTI6 truth; no complete harvest | Exact limit UNKNOWN |
| Blockstream Esplora BTC tip | — duplicate, see above — | Reuse `fetchBitcoinTip` or replace; broadcast endpoints never used | Exact limit UNKNOWN |

## Denominators this lane must not blur

- Panel: 84 keyless + 7 keyed seams, kept separate, never
  cited as one number (`scripts/api-panel-truth-test.mjs`).
- Registry: 91 entries / 82 wired — a different universe.
  Derivation (measured 2026-12-15): `API_REGISTRY` catalog
  parts 19 + 49 + 23 = 91 entries, `wired: true`
  19 + 43 + 20 = 82 (9 unwired). Living docs previously said
  "registry (90)"; that stale count was corrected to 91/82
  with this derivation in the extra lane following this MAP
  (`docs/COUNTS-REFRESH-2026-12-15.md`,
  `docs/HANDOFF-2026-12-15-NEXT-STACK.md`,
  `docs/START-HERE-2026-12-14.md`), pinned by the panel-truth
  checker. 84 + 7 also equals 91 arithmetically; coincidence,
  not a panel total.
- Health: 88 observations per LOAD (85 keyless legs + 3
  keyed-seam legs), UNMEASURED before the first LOAD
  (`scripts/api-provider-health-honesty-test.mjs`).
- Tier 15 preview: 89 wired as-is, 90 only with the
  Blockstream duplicate replaced. Neither is a current count.

Preserved: main / PR #1 untouched, no push, no secrets,
`CAN_EXECUTE = false`, IndexedDB v3, DeepSeek excluded.
