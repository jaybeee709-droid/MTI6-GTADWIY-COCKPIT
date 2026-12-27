# Dated keyless probes — 2026-12-27

Sequential, one request per leg, read-only, no retry, run
2026-12-27 ~08:02 EST (13:02 UTC). Base snapshot head 83d851c
(CI green exact head per parent). Main/PR #1/production
untouched, execution DISABLED, no secrets, DeepSeek excluded.
No push in this lane.

## Method (honest routing)

Wikipedia/Wikidata/World Bank/Overpass/USGS Water/NOAA buoy
(and FRED CSV) have **no gateway action** — they are direct
keyless consumers (`src/lanes1-4-keyless-consumers.ts`,
`src/fifty-lanes1-10.ts` KEYLESS_PROBE_PLAN), so each was
probed once at its exact consumer endpoint with the planned
payload (Bitcoin / Q131723 / USA / 40.71,-74.01 600m /
site 01646500 / station 41001 / GDP).
The other WIRED_KEYLESS_UNTESTED gateway legs in
`src/api-full-hookup-matrix.ts` not yet dated (NWS,
Open-Meteo, USGS quakes, DefiLlama — OpenSky/MTA/OSRM were
dated earlier today) plus CONFIGURED_UNTESTED `osm.geocode`
were probed once via Deploy Preview
`POST https://deploy-preview-1--mti6-gtadwiy-cockpit.netlify.app/api/mti6`
with `{action, payload}`.

## Results — 13 rows: 10 CONNECTION_TESTED, 3 named failures

| Leg | Via | State | Evidence (2026-12-27) |
|---|---|---|---|
| Wikipedia summary | direct | CONNECTION_TESTED | 200, standard, extract 516 chars, en.wikipedia.org/wiki/Bitcoin, rev 2026-12-13 |
| Wikidata Q131723 | direct | CONNECTION_TESTED | 200, label Bitcoin, 155 sitelinks |
| World Bank population USA | direct | CONNECTION_TESTED | 200, latest 2025 = 341,784,857, source updated 2026-12-16 |
| World Bank country USA | direct | CONNECTION_TESTED | 200, North America, High income, Washington D.C. |
| Overpass POI 600m NYC | direct | CONNECTION_TESTED | 200, elements at 50 cap, private/no dropped by parser |
| USGS Water IV 01646500 | direct | FETCH_FAILED_UNMEASURED | fetch failed ~10.5s, no HTTP answer, not retried |
| NOAA NDBC 41001 | direct | HTTP_404_NO_DATA | 404 for realtime2/41001.txt, not retried |
| FRED CSV GDP | direct | TIMEOUT_UNMEASURED | no answer in 25s, not retried |
| NWS forecast | gateway nws.forecast | CONNECTION_TESTED | ok, noaa-nws, PREDICTED, 4 periods |
| Open-Meteo current | gateway openmeteo.current | CONNECTION_TESTED | ok, open-meteo, 33.7°F answered |
| USGS quakes | gateway usgs.quakes | CONNECTION_TESTED | ok, usgs, measured count 0 (real zero) |
| DefiLlama chains | gateway defillama.chains | CONNECTION_TESTED | ok, defillama, 426 chains |
| OSM geocode | gateway osm.geocode | CONNECTION_TESTED | ok, openstreetmap, 2 results, New York 40.7127281,-74.0060152 |

Counts: 13 total = 8 direct + 5 gateway; 10 CONNECTION_TESTED
+ 1 HTTP_404_NO_DATA + 1 FETCH_FAILED_UNMEASURED +
1 TIMEOUT_UNMEASURED. No 429/402 seen; hard-stop rule armed
but not triggered.

## Truth rules

- CONNECTION_TESTED is that date/leg only — never LIVE, never
  STAR-routing authorized, no credits/inference/sessions/writes.
- USGS Water + FRED CSV stay UNMEASURED (UNKNOWN, never 0);
  NDBC 41001 is NO_DATA for that station file. Rechecks belong
  to a later dated pass (NDBC: pick a reporting station).
- Record: `src/dated-probes-keyless-2026-12-27.ts`; panel line
  in TwentyLanesPanel; test `scripts/dated-probes-keyless-test.mjs`.
