# Dated probes — next lane C keyless knowledge/nature (2026-12-27)

Deploy Preview probe 2026-12-27 ~09:25 EST (parent record).
Record module: `src/dated-probes-next-c-2026-12-27.ts`;
registry `src/api-next-c-keyless.ts`. Main/PR #1/production
untouched. Execution DISABLED. No retry, no fallback hop.

## Result: 7 CONNECTION_TESTED + 1 RATE_LIMITED = 8 legs

- CONNECTION_TESTED 2026-12-27 ~09:25 EST (dated only, never
  LIVE, never STAR-routing authorized): `nasa.eonet`,
  `gbif.occurrences`, `inaturalist.observations`,
  `openlibrary.search`, `archive.search`, `europepmc.search`,
  `pubmed.search`.
- RATE_LIMITED: `semanticscholar.search` answered upstream
  429 — hard stop, not retried, no fallback hop. It is not
  connection-tested and no paper rows are claimed; a later
  dated recheck is the only next step. Unauthenticated shared
  pool; no key used.

No row counts are claimed beyond "answered": the parent record
named the legs and states, not counts.

## Counts after promotion (derived in code, not hand-counted)

Hookup matrix stays 127 rows: 19 RECORDED_LIVE + 18
CONNECTION_TESTED + 1 RATE_LIMITED + 24 KEY_STORED + 14
CONFIGURED_UNTESTED + 3 WIRED_KEYLESS_UNTESTED + 10 LOCAL_ONLY
+ 38 NOT_CONNECTED = 127. The 6 promoted matrix rows are
gbif/inaturalist/openlibrary/archive/europepmc/pubmed;
`nasa.eonet` is a leg note inside the `gateway.nasa` row,
which stays RECORDED_LIVE for the separate FIRMS leg.
Gateway census unchanged: 141 actions / 88 families.

## Integrated get wave (2026-12-27)

Counts above are this lane alone. Integrated with get lane B
(7 new matrix rows; usgs.volcanoes joins the existing usgs row):
matrix 134 rows = 19 RECORDED_LIVE + 18 CONNECTION_TESTED +
1 RATE_LIMITED + 24 KEY_STORED + 14 CONFIGURED_UNTESTED +
10 WIRED_KEYLESS_UNTESTED + 10 LOCAL_ONLY + 38 NOT_CONNECTED.
Gateway census 149 actions / 95 families.
