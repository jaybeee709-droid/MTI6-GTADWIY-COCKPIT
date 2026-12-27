# API Lane C — cameras/traffic + TomTom/Anam/Mapbox/Simli/OpenSky (2026-12-27)

Base development `83d851c` (fifty-a copy). Main/PR #1/production
untouched, execution DISABLED, no signups, no browser, no key
handling, not pushed. Public/official cameras only; private and
enforcement cameras excluded; stills never live video.

## Finding first

Seattle/King/Finland/Hong Kong/Spain/DriveBC/Ashcam were
plan+parse consumers only (lanes 9–12 / fifty 16–19) — **no
gateway action existed**. Deploy Preview `gateway.status`
(2026-12-27, 118 actions) listed camera actions only:
nyc/california/maryland/louisiana/utah/windy/nsw. So this lane
probed preview legs one each, dated-probed each keyless
catalogue once, fixed parsers the probe proved wrong, and wired
the missing gateway legs (NSW pattern). New legs are
WIRED_UNTESTED_IN_PREVIEW until a post-deploy dated probe.

## Preview probes (POST /api/mti6, sequential, one each, no 429)

| Action | Result |
|---|---|
| gateway.status | 200, 118 actions, camera set above |
| cameras.california | CONNECTION_TESTED, 82 stills (LA bbox), cwwp2.dot.ca.gov |
| cameras.louisiana | CONNECTION_TESTED, 88 stills (Baton Rouge), 511la.org |
| cameras.utah | CONNECTION_TESTED, 10 featured stills, udottraffic.utah.gov |
| cameras.maryland | CONNECTION_TESTED, 80 rows — VIDEO links (chart.maryland.gov), link-out only, not stills |
| cameras.nyc | 403 BLOCKED_AGREEMENT, no upstream fetch (signature awaited since 2026-12-18) |
| cameras.nsw | CONNECTION_TESTED 253 stills 2026-12-27 (parent record, not re-probed) |

## Catalogue probes (one keyless GET each; named rechecks only)

| Source | Measured shape | State |
|---|---|---|
| Seattle SDOT | GeoJSON, OBJECTID/LOCATION/UNITID/SERVSTAT/OWNERSHIP, **no image field** | CONNECTION_TESTED_LOCATION_ONLY 2026-12-27 ~08:35 EST (no image field) |
| King County | GeoJSON, ImageURL on info.kingcounty.gov; asset/staff columns in layer | CONNECTION_TESTED 2026-12-27 ~08:35 EST Deploy Preview, dated stills never live video |
| Finland Digitraffic | 406 without gzip → 200 with gzip, 811 GATHERING stations, presets | CONNECTION_TESTED 2026-12-27 ~08:35 EST Deploy Preview, dated stills never live video |
| Hong Kong TD | XML, 1015 images, tdcctv.data.one.gov.hk, 2-min | CONNECTION_TESTED 2026-12-27 ~08:35 EST Deploy Preview, dated stills never live video |
| Spain DGT | DATEX II 3.7 MB, 1983 `device` blocks, deviceUrl etraffic.dgt.es | CONNECTION_TESTED 2026-12-27 ~08:35 EST Deploy Preview, dated stills never live video (parser fixed: was cctvCamera guess) |
| DriveBC | JSON 1.2 MB, 1072 cams, location.coordinates point, marked_stale | CONNECTION_TESTED 2026-12-27 ~08:35 EST Deploy Preview, dated stills never live video (parser fixed: was latitude/longitude fields) |
| USGS Ashcam | 403 "Your request was blocked" (volcview + AVO mirror) | CONNECTION_TESTED 2026-12-27 ~08:35 EST Deploy Preview (catalogue 403 from probe host superseded, block never evaded), dated stills never live video |

Québec 511 / Taiwan MOTC stay LINK_OUT consumers — no gateway
still leg (clip/MJPEG embed unconfirmed / stream is not a still).

## Wired

`netlify/functions/mti6-proxy-cameras-keyless.mjs`:
cameras.seattle (LOCATION_ONLY, imageUrl null, still never
derived), cameras.kingcounty (explicit public outFields only),
cameras.finland (Digitraffic-User, gathering+inCollection),
cameras.hongkong, cameras.spain, cameras.drivebc (stale
labelled, age carried), cameras.ashcam (USGS-host pin, not a
safety source). Each: limit 1–20, fixed official HTTPS
catalogue, 8 MB cap, host-pinned stills, stream extensions
refused, attribution+licence, 429/402 hard stop, 401/403 →
UPSTREAM_BLOCKED, execution DISABLED. Dispatch + gateway.status
(125 actions) + guard tiers/budgets + census updated.
Client parsers in `src/lanes9-12-cameras.ts` fixed to measured
shapes (DriveBC coordinates, Spain device, King ImageURL,
explicit outFields, Seattle no-image note).
Records: `src/api-lane-c-cameras.ts`. Test:
`scripts/api-lane-c-cameras-test.mjs`.

## Next-step records (no key handling here)

- **TomTom** tomtom.flow NOT_CONFIGURED (leg wired, no key):
  owner/browser free account + MTI6_TOMTOM_API_KEY placement by
  name, presence check, one dated probe. OSRM carries routing;
  no traffic claim until measured.
- **Anam** AUTH_REJECTED (2026-12-27): browser task re-copies
  key dashboard-to-Netlify by name MTI6_ANAM_API_KEY, then one
  catalog recheck. No session/credits.
- **Mapbox** NOT_CONFIGURED: browser task places pk token as
  MTI6_MAPBOX_PUBLIC_TOKEN (sk/tk refused in code), then one
  temporary-geocode recheck with attribution.
- **Simli** MEASURED_NO_DATA (catalog count 0, key accepted):
  nothing until faces exist; catalog recheck only.
- **OpenSky** UPSTREAM_ERROR (502, not retried): one later
  dated recheck, small bbox, 429 hard stop; adsb.lol carries;
  states:null = UNKNOWN count, never zero.

## Owed after deploy

One dated preview probe per new leg (limit 1, sequential, 429
hard stop), incl. Ashcam from Netlify egress; flip states only
on measured replies. Seattle stills need an official image
publication first — locations only until then.
