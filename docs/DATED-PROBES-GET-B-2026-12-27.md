# Dated probes — get lane B keyless legs (2026-12-27)

Deploy Preview probe 2026-12-27 ~10:01 EST (parent record).
Record module: `src/dated-probes-get-b-2026-12-27.ts`;
registry `src/api-get-b-keyless.ts`; handler
`netlify/functions/mti6-proxy-keyless-getb.mjs`.
Base development `8fcba83`. Main/PR #1/production untouched.
Execution DISABLED. No retry, no fallback hop, no secrets,
accounts, credits, or browser cards in this lane. No push
from this lane (integrator pushes).

## Result: 6 CONNECTION_TESTED + 2 UPSTREAM_ERROR = 8 legs

- CONNECTION_TESTED 2026-12-27 ~10:01 EST (dated only, never
  LIVE, never STAR-routing authorized): `openverse.images`,
  `openfda.enforcement` (no key used), `sunrise.times`,
  `usgs.volcanoes`, `swpc.kp`, `grants.search`.
- UPSTREAM_ERROR: `commons.search` and `loc.search` answered
  gateway 502 — not retried, no fallback hop. They are not
  connection-tested and no media/catalogue rows are claimed;
  a later dated recheck is the only next step.

No row counts are claimed beyond "answered": the parent record
named the legs and states, not counts. A later success on the
two 502 legs is not retroactively connection-tested (handler
answers `UPSTREAM_ERROR_DATED` with the 2026-12-27 date).

## Counts after promotion (derived in code, not hand-counted)

Hookup matrix stays 134 rows: 19 RECORDED_LIVE + 23
CONNECTION_TESTED + 1 RATE_LIMITED + 2 UPSTREAM_ERROR + 24
KEY_STORED + 14 CONFIGURED_UNTESTED + 3 WIRED_KEYLESS_UNTESTED
+ 10 LOCAL_ONLY + 38 NOT_CONNECTED = 134. The 5 promoted
matrix rows are openverse/openfda/sunrise/swpc/grants;
`usgs.volcanoes` is a leg note inside the existing `usgs`
row, already CONNECTION_TESTED for `usgs.quakes`; commons/loc
move WIRED_KEYLESS_UNTESTED -> UPSTREAM_ERROR. Wired-keyless
left: opensky/mta/osrm.
Proper-connection verdicts: 19 measured / 23 tested-dated /
1 rate-limited / 2 upstream-error / 24 key-test-next / 17
wired / 10 local / 17 seam / 21 blocked = 134.
Gateway census unchanged: 149 actions / 95 families.

Shared watch (proxy, census, matrix, provider seed counts):
pins regenerated in this lane; integration regenerates once
across lanes, so these counts may move when other lanes land.
