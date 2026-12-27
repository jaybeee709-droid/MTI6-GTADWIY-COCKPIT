# Dated Deploy Preview probes, second batch — 2026-12-27

15 newly wired keyless legs answered on Deploy Preview
2026-12-27 ~08:35 EST (parent record). Main/PR #1/production
untouched, execution DISABLED, no secrets, DeepSeek excluded.
No push in this lane.

## Results — 15 CONNECTION_TESTED = 8 database + 7 cameras

Database (API lane B): `edgar.submissions`,
`usaspending.awards`, `nyc.socrata`, `digitraffic.marine`,
`crossref.work`, `arxiv.search`, `openalex.work`, `fred.csv`.
Earlier same-day curl timeouts (USAspending, FRED CSV direct)
are superseded for the gateway legs; keyed `fred.series`
stays KEY_STORED, not connected/tested.

Cameras (API lane C): `cameras.seattle` LOCATION_ONLY (no
image field; still URL never derived), `cameras.kingcounty`,
`cameras.finland`, `cameras.hongkong`, `cameras.spain`,
`cameras.drivebc`, `cameras.ashcam` — dated stills, never
live video. Ashcam catalogue 403 from the earlier probe host
is superseded by the preview answer; no block was evaded.

Plus the 10 keyless CONNECTION_TESTED from ~08:02 EST
(`docs/DATED-PROBES-KEYLESS-2026-12-27.md`): Wikipedia,
Wikidata, World Bank population + country, Overpass, NWS,
Open-Meteo, USGS quakes (measured 0), DefiLlama, OSM geocode.
USGS Water (fetch failed) and NDBC 41001 (404) stay
unmeasured/no-data, never zero.

## Truth rules

- CONNECTION_TESTED is that date/leg only — never LIVE, never
  STAR-routing authorized, no credits/inference/sessions/writes.
- Stills are never live video; Seattle is location-only.
- No row counts are claimed for the 15 beyond "answered":
  the parent record named the legs, not counts.
- Records: `src/dated-probes-preview-2026-12-27.ts`,
  `src/api-lane-b-keyless-db.ts`, `src/api-lane-c-cameras.ts`,
  `src/lanes1-4-keyless-consumers.ts`; hookup matrix +
  proper-connection census + gateway census promoted;
  panel lines in TwentyLanesPanel / FunctionHooksPanel.
