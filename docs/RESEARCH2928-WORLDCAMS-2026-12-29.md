# World traffic cameras — Lane E (owner Dec 29 11:09 EST)

Owner exact: "We need the whole entire world traffic cameras".
**Whole-world is NOT done.** This lane ships the per-country
coverage registry + 5 genuinely-new keyless gateway legs, and
names every remaining gap. Nothing here claims live video:
stills are NEAR-LIVE_STILL, metadata is LOCATION_ONLY,
streams stay LINK_OUT unless an official record supplies HLS.

## Audit first (base b7c6b15)

- Geo spine measured in code: **177 countries** / 52 US states /
  292 cities (`js/data/world-map.js`, `src/town-cameras.ts`).
  The "184/376" figure in the lane brief does not match code;
  registry uses the measured 177 + 2 supplemental wired
  territories absent from the spine (Hong Kong, Singapore) = 179 rows.
- Existing gateway camera actions (census cameras family, 14):
  cameras.nyc/california/maryland/louisiana/utah/windy/nsw/
  seattle/kingcounty/finland/hongkong/spain/drivebc/ashcam.
  Lane B Dec 29 adds austin.cameras + iceland.webcams — not rebuilt.
- Map legs (CAMERA_SOURCES, 28): US state/city DOTs, TfL London,
  Ontario/Toronto, NZTA. Candidates/blocked in
  `src/world-camera-registry.ts`; consumers in
  `src/lanes9-12-cameras.ts` (Québec/Taiwan were plan-only,
  no gateway action — Lane E adds those two actions).
- OpenTrafficCamMap (10,339 cams, MIT dataset): **catalog only,
  not wired** — USA.json schema breaking change in progress,
  per-camera image terms vary by agency; pin a Zenodo snapshot
  + per-source licence audit before any ingest.
- NSW keyless `data.livetraffic.com/cameras/traffic-cam.json`
  reported CC BY 4.0 by third parties: not wired (would
  duplicate cameras.nsw); integrator may repoint after a dated
  licence/endpoint probe.

## Coverage registry (`src/research2928-worldcams.ts`, 21,714 B, lazy-load panel)

Classes: WIRED_KEYLESS / CATALOG_OFFICIAL_LINK /
KEYED_OR_AGREEMENT_FADED (owner-tap queue, faded inert) /
NO_DATA_GAP. Licence state per row; reachable ≠ licensed;
UNVERIFIED marked. Counts derived in code (`worldCamCounts()`),
`worldCamProblems()` validates parts-sum/no-duplicate/labels.

| Region | Total | Wired | Catalog | Faded | Gap |
|---|---|---|---|---|---|
| North America | 18 | 2 | 0 | 0 | 16 |
| South America | 13 | 0 | 0 | 0 | 13 |
| Europe | 41 | 4 | 12 | 8 | 17 |
| Africa | 51 | 0 | 1 | 0 | 50 |
| Asia (incl. HK/SG supplemental) | 47 | 3 | 1 | 1 | 42 |
| Oceania | 7 | 1 | 0 | 1 | 5 |
| Antarctica | 2 | 0 | 0 | 0 | 2 |
| **Total** | **179** | **10** | **14** | **10** | **145** |

Wired countries: USA, Canada, United Kingdom (London),
Finland, Spain, Iceland (Lane B), Taiwan, New Zealand,
Hong Kong, Singapore.
Catalog: Ireland, Croatia, Luxembourg, France, Germany
(EMPTY_UPSTREAM), Belgium, Italy, Greece, Switzerland,
Slovakia, Bulgaria, Lithuania, Japan, South Africa.
Faded (owner-tap queue): Norway, Sweden, Austria, Denmark,
Estonia, Czechia, Poland, Slovenia, South Korea, Australia.
Gap (145, owed — full list in code via `gapCountries`):
all of South America; 50/51 Africa; most of Asia
(Indonesia/Malaysia/Thailand/Philippines/India/China/UAE/
Qatar/Saudi/Israel/Turkey named authorities, rest UNKNOWN);
Netherlands (NDW publishes loops/events CC0, images excepted
— no camera images), Portugal, Hungary, Latvia, Cyprus,
Russia, Ukraine, Belarus, Romania, Moldova, Albania,
Bosnia and Herz., North Macedonia, Serbia, Montenegro,
Kosovo, N. Cyprus; Mexico + Central America/Caribbean;
Pacific islands; Antarctica (research-station cams are not
traffic cameras — gap is honest).

Notable verified findings: Singapore data.gov.sg keyless
(Open Data Licence; DataMall fuller set free-key);
Ireland TII camera map exists but documented camera API not
verified (undocumented GraphQL not wired); Croatia HAK/HC
camera GeoJSON+DATEX listed on national access point
(distribution URL/terms probe owed); Luxembourg CITA CC0
locations, pictures © CITA link-only; Estonia CC BY dataset
but DATEX needs registration+approved key; Denmark no public
webcam layer, NAP credentialed; France/Belgium open DATEX
events, no open camera images; India/Kenya/Colombia/Qatar
camera systems enforcement-framed — excluded on purpose.

## New gateway legs (`mti6-proxy-research2928-worldcams.mjs`)

`handleResearch2928WorldcamsLeg(action, payload, fetchImpl)`
returns null for unknown actions. Fixed hosts, limit 1–50,
429/402 hard stop, absent=null, CONFIGURED_UNTESTED,
execution DISABLED.

- `cameras.singapore` — data.gov.sg LTA stills, images pinned
  to images.data.gov.sg, NEAR-LIVE_STILL.
- `cameras.calgary` — Open Calgary Socrata k7p9-kppz stills,
  image host pinned trafficcam.calgary.ca, NEAR-LIVE_STILL.
  Schema confirm owed on dated probe.
- `cameras.livetrafficcam` — US DOT metadata+liveness by
  state (LiveTrafficCam, CC BY source files, agency
  attribution per row), LOCATION_ONLY + official_url.
  liveStatus is the provider's HTTP check, not an MTI6 LIVE claim.
- `cameras.quebec` — Québec 511 WFS metadata, CC BY 4.0,
  LOCATION_ONLY + viewer link-out; clip URLs never derived.
- `cameras.taiwan` — MOTC CCTV.xml catalogue, OGDL Taiwan,
  LINK_OUT to .gov.tw stream only; MJPEG never a still.
  Catalogue schema confirm owed on dated probe.

## Shared integration (integrator-only, exact lines)

1. `netlify/functions/mti6-proxy.mjs`: import
   `handleResearch2928WorldcamsLeg` beside line 158
   (`handleKeylessCameras` import); add dispatch case beside
   the cameras.seattle…ashcam case (~line 1335):
   `case "cameras.singapore": case "cameras.calgary": case "cameras.livetrafficcam": case "cameras.quebec": case "cameras.taiwan": { const payload = body.payload === undefined ? {} : body.payload; return handleResearch2928WorldcamsLeg(action, payload); }`
   Add the 5 actions to the gateway.status actions array
   (line 842) + note text.
2. `netlify/functions/mti6-proxy-guard.mjs`: add
   `"cameras.singapore": "keyless", "cameras.calgary": "keyless", "cameras.livetrafficcam": "keyless", "cameras.quebec": "keyless", "cameras.taiwan": "keyless"`
   to the class map (near cameras.nsw keyed line) and provider
   names `singaporeLta / calgaryOpenData / liveTrafficCam /
   quebec511 / taiwanMotc` in the provider map (near
   cameras.seattle provider entries).
3. `src/gateway-action-census.ts` cameras family (lines
   102–111): append the 5 actions; handler +=
   `+ mti6-proxy-research2928-worldcams.mjs`; extraSteps note
   CONFIGURED_UNTESTED + dated probe owed. Count pins:
   gateway actions +5, cameras family 14 → 19 (+ Lane B 2
   wherever integrator counts those).
4. Picker (`src/worlds/TownCamerasPanel.tsx` +
   `src/town-cameras.ts` hierarchy country→state→town):
   lazy-import `research2928-worldcams`; country row id
   `worldCamPickerId(country)` = `worldcam:<slug(country)>`
   (slug matches town picker), badge = class + label;
   faded rows inert with owner-tap reason, gap rows show
   NO_DATA + owed note, catalog rows link out. State/town
   levels unchanged (TownPlace); camera rows attach at
   country level, gateway results filter by town proximity
   via existing distKm.
5. Map pins: `worldCamPin(row, cam)` shape
   `{id: 'worldcam:<country-slug>:<camId>', lat, lon, title,
   country, region, cls, label, imageUrl|null, officialUrl|null,
   attribution, licence}` — render image only when
   label=NEAR-LIVE_STILL and imageUrl non-null; LOCATION_ONLY/
   LINK_OUT pins open officialUrl, never a derived still.
6. Panel: extend `WorldCameraRegistryPanel` (mounted
   FunctionHooksPanel line 510) with lazy coverage section
   from `worldCamCounts()`; do not eager-import the 21.7 KB
   registry into entry chunk.

## Owed

- Dated Deploy Preview probes: all 5 new actions (Calgary +
  Taiwan schema confirm especially).
- Owner-tap queue (faded 10): free keys/accounts Norway,
  Sweden, Austria, Denmark, Estonia, Czechia, Poland,
  Slovenia, South Korea; Australia NSW probe/QLD register.
- Catalog→wired probes: Croatia NPT distribution URL/terms,
  Catalonia SCT cameres schema, Ireland documented API,
  Luxembourg image terms, NSW keyless feed licence.
- 145 NO_DATA_GAP countries: per-region authority hunts,
  Africa + South America first (zero wired/catalog except
  South Africa link-out).
- OpenTrafficCamMap pinned-snapshot licence audit.

Tests: `node scripts/research2928-worldcams-test.mjs` 37/37
(mock-fetch; spine == geo countries exactly; parts sum).
