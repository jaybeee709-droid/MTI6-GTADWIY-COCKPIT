# World cameras SA+NA — lane A hunt, 2026-12-29

Base detached 676d4b0. Depth-2 lane, slices run by lead (no workers).
Hunted every SA+NA `NO_DATA_GAP` row (29) + rechecked wired
Canada/USA (no SA/NA country was catalog/faded at country level;
subnational faded rechecked inside Canada). Official
DOT/highway/511/municipal sources only; enforcement, police
surveillance, face/plate systems named as gap reasons, never wired
or catalogued as viewing. Reachable ≠ licensed; stills are
NEAR-LIVE_STILL, never live video. No signup/key/scraping.

## Counts (parts = sum)

- SA 13 = WIRED 1 + CATALOG 3 + FADED 0 + GAP 9
- NA 18 = WIRED 2 + CATALOG 1 + FADED 0 + GAP 15
- Total 31 = 3 + 4 + 0 + 24

Was: SA 0/0/0/13, NA 2/0/0/16. Net: Colombia GAP→WIRED,
Brazil/Chile/Uruguay GAP→CATALOG, Puerto Rico GAP→CATALOG,
Canada stays WIRED with one new location leg.

- WIRED: Colombia (new), Canada, United States of America
- CATALOG: Brazil, Chile, Uruguay, Puerto Rico
- FADED (country level): none. Subnational owner-tap queue:
  Alberta/Manitoba/New Brunswick/Newfoundland & Labrador/Yukon
  511 developer keys (AB + MB official docs rechecked 2026-12-29:
  key required, OpenMB licence for Manitoba), Ottawa camera-image
  certificate (free, 60 s interval). SK/NS/PEI catalog-only stands.
- GAP SA: Argentina, Bolivia, Ecuador, Falkland Is., Guyana,
  Paraguay, Peru, Suriname, Venezuela
- GAP NA: Bahamas, Belize, Costa Rica, Cuba, Dominican Rep.,
  El Salvador, Greenland, Guatemala, Haiti, Honduras, Jamaica,
  Mexico, Nicaragua, Panama, Trinidad and Tobago

Per-country authority, searched evidence (all dated 2026-12-29),
licence state and label live in `src/worldcams2-sa-na.ts` rows —
that file is the record; this doc does not duplicate it.

## New keyless legs (CONFIGURED_UNTESTED)

`netlify/functions/mti6-proxy-worldcams2-sa-na.mjs`, handler
`handleWorldcams2SaNaLeg`, actions:

- `cameras.medellin` — datos.gov.co Socrata resource `6ic8-r398`
  (Cámaras CCTV Movilidad – SIMM), metadata/locations only,
  open licence per Ley 1712 de 2014. SIMM mapas stills (~3 min)
  link-out only; fotodetección rows dropped by parser.
  Dataset page itself returned 403 to the text fetcher
  2026-12-29; dataset id/link taken from Medellín's official
  open-data index. Schema probe owed on Deploy Preview.
- `cameras.ottawa` — documented keyless JSON
  `traffic.ottawa.ca/map/service/camera`, locations only.
  Licence UNVERIFIED on that page (FAQ permits developer reuse;
  confirm OGL-Ottawa). Images certificate-keyed = faded, never
  derived/hotlinked. Schema probe owed.

Both: fixed HTTPS host, limit 1–50, 429/402 hard stop no retry,
absent = null never 0, execution DISABLED.

## Shared changes needed (integrator only — not done here)

1. `src/research2928-worldcams.ts`: merge SA/NA rows from
   `src/worldcams2-sa-na.ts` as overrides (31 rows; Colombia,
   Brazil, Chile, Uruguay, Puerto Rico class changes above;
   Canada/USA note refresh). Add `cameras.medellin` +
   `cameras.ottawa` to `WORLDCAMS_NEW_ACTIONS` (or successor list).
   Global counts become: total 179 unchanged; WIRED 10→11
   (Colombia), CATALOG 14→18, FADED 10 unchanged, GAP 145→140
   (11+18+10+140 = 179; verify against live merged counts,
   other lanes move these too).
2. `netlify/functions/mti6-proxy.mjs` dispatch: import
   `handleWorldcams2SaNaLeg` + `WORLDCAMS2_SA_NA_ACTIONS`, add
   `cameras.medellin`, `cameras.ottawa` to allowlist/census
   (+2 actions, cameras family; family count unchanged if
   cameras family already counted).
3. Census/matrix/count pins + panel mounts: integrator recount;
   lazy-load rows module (bundle ceilings unchanged, not raised).
4. Owner-tap queue additions: AB/MB/NB/NL/YT 511 keys, Ottawa
   image certificate — queue only, no signup by Muse.

## Owed / unverified

- Dated Deploy Preview probes: both legs (schema + shape),
  Medellín dataset fields, Ottawa JSON shape + OGL-Ottawa licence.
- Puerto Rico ACT imagery terms; Brazil COR-Rio/CET reuse terms;
  Chile UOCT public-access route — all UNVERIFIED, link-out only.
- Gap countries: re-hunt only on new official portal evidence;
  several are enforcement/surveillance-only by design (excluded).

## Verify

`node --check` both .mjs files; `node scripts/worldcams2-sa-na-test.mjs`
PASS (counts parts=sum per region, gap evidence dated, parsers,
429 no-retry, fake fetch only). No build/tsc/install (integrator).
