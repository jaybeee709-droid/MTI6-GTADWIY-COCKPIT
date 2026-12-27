# Dated probes — get2 lane B keyless legs (2026-12-27)

Deploy Preview probes run 2026-12-27 ~17:22 EST by the
coordinator. Record module:
`src/dated-probes-get2b-2026-12-27.ts`; registry
`src/api-get2-b-keyless.ts`; handler
`netlify/functions/mti6-proxy-keyless-get2b.mjs`.
Live development head verified
`9cccf451a4bda35478257441ba78240004067700` per task; main
`f785c45` frozen, PR #1 open/unmerged, production untouched.
Execution DISABLED. No secrets, accounts, browser, or cards
in this lane. No push from this lane (integrator pushes).

## Result: 8 CONNECTION_TESTED = 8 legs

`gateway.status` ok (probes no upstream; proves no leg by
itself). All 8 get2-B legs answered ok RESULTS:

- `dbpedia.lookup` — count 3
- `musicbrainz.artists` — count 3
- `openfoodfacts.product` — product returned
- `bls.series` — count 3
- `fcc.block` — block returned
- `census.geocode` — count 1
- `wikidata.search` — count 3
- `tvmaze.shows` — count 3

CONNECTION_TESTED 2026-12-27 for that date/leg only — never
LIVE, never STAR-routing authorized. Recheck dated before
relying; 429/503 is a hard stop, no retry/fallback hop.

## Counts after promotion (derived in code, not hand-counted)

Reconciled from code first: before this record the matrix
was 141 rows with WIRED_KEYLESS_UNTESTED 10 = opensky/mta/
osrm + the 7 new get2-B family rows (`census.geocode` joins
the existing census row). The "17 (was 10)" in
`docs/API-GET2-B-KEYLESS-2026-12-27.md` was that lane's own
base, before the get lane B promotions were integrated; it
is superseded by the integrated count above.

Hookup matrix stays 141 rows: 19 RECORDED_LIVE + 30
CONNECTION_TESTED + 1 RATE_LIMITED + 2 UPSTREAM_ERROR + 24
KEY_STORED + 14 CONFIGURED_UNTESTED + 3 WIRED_KEYLESS_UNTESTED
+ 10 LOCAL_ONLY + 38 NOT_CONNECTED = 141. The 7 promoted
matrix rows are dbpedia/musicbrainz/openfoodfacts/bls/fcc/
wikidata/tvmaze; `census.geocode` is a leg note inside the
existing `census` row, which stays KEY_STORED for the keyed
`census.population` leg (untested) — same pattern as
fred.csv/usgs.volcanoes/nasa.eonet. Wired-keyless left:
opensky/mta/osrm.
Proper-connection verdicts: 19 measured / 30 tested-dated /
1 rate-limited / 2 upstream-error / 24 key-test-next / 17
wired / 10 local / 17 seam / 21 blocked = 141.
Gateway census unchanged: 157 actions / 102 families.

Shared watch files touched: hookup matrix
(`src/api-full-hookup-matrix.ts`), gateway census
(`src/gateway-action-census.ts`), TwentyLanesPanel, and the
count pins in the matrix/proper-connection/universal-
acquisition/get2-B tests. Proper-connection census and
FunctionHooksPanel derive from the matrix and needed no
edit. Integration regenerates pins once across lanes, so
these counts may move when other lanes land.
