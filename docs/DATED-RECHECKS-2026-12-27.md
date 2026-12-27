# Dated rechecks — 2026-12-27 (~08:39–08:41 EST)

Sequential, one request per leg, read/catalog only, no retry.
429/402 would have been a hard stop; none seen. First-pass
records (`dated-probes-2026-12-27`,
`dated-probes-keyless-2026-12-27`) stand as history; this is
the later same-day recheck of the owed legs. Record module:
`src/dated-rechecks-2026-12-27.ts`. CONNECTION_TESTED is for
that date/leg only — never LIVE, never STAR-routing
authorized. Execution DISABLED.

7 legs: 4 direct keyless consumers + 3 Deploy Preview gateway
(`POST /api/mti6 {action, payload}`). USGS Water and NOAA
NDBC have no gateway action; their leg is the direct consumer
in `lanes1-4-keyless-consumers`.

| Leg | Via | Result |
| --- | --- | --- |
| USGS Water IV site 01646500 | direct | **CONNECTION_TESTED** — HTTP 200, 2 series, 00060=54100, 00065=7.14, provisional 2026-12-27T07:50-05:00 (first pass FETCH_FAILED) |
| NOAA NDBC 41001 | direct | HTTP_404_NO_DATA — 404 again; `activestations.xml` lists 41001 `met=n`, no realtime file published |
| NOAA NDBC 44025 (Long Island) | direct | **CONNECTION_TESTED** — HTTP 200, row 2026-12-27T12:40Z, WVHT 1.0m, DPD 9s, WTMP 11.0C, MM=null; `met=y` |
| FRED CSV GDP direct | direct | TIMEOUT_UNMEASURED — no answer in 25s, same as first pass |
| FRED CSV GDP gateway | `fred.csv {seriesId:GDP,limit:5}` | **CONNECTION_TESTED** — 200 RESULTS, 5 of 319 points, latest 2026-07-01 = 33067.806 |
| Simli faces | `simli.faces {}` | MEASURED_NO_DATA — 200 CATALOG count 0 again; key accepted, no faces |
| OpenSky states NYC bbox | `opensky.states {40.4,-74.3,41.0,-73.7}` | UPSTREAM_ERROR — one recheck, gateway 502 after ~10.1s (10s upstream timeout), not retried |

Totals: 3 CONNECTION_TESTED, 1 MEASURED_NO_DATA,
1 HTTP_404_NO_DATA, 1 TIMEOUT_UNMEASURED, 1 UPSTREAM_ERROR.
0 live claims, 0 STAR-routing authorized.

Fix from this pass: `fetchNdbcBuoy` default station
41001 → 44025 (41001 publishes no met file). FRED direct
stays UNMEASURED from the build host; the gateway `fred.csv`
leg is the measured path. OpenSky stays UPSTREAM_ERROR;
adsb.lol carries aircraft meanwhile.
