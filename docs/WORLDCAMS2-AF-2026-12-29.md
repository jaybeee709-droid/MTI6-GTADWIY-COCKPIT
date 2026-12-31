# World cameras 2 — Africa gap hunt, Lane B (owner Dec 29 2026)

Base `676d4b0`. Hunted **every** Africa `NO_DATA_GAP` country in
`src/research2928-worldcams.ts` (AF spine 51; South Africa already
catalog, so 50 gap rows) for official road/highway-authority
traffic cameras. Web search Dec 29 2026, EN/FR/PT authority
queries (SANRAL, ADM, ADA, Tunisie Autoroutes, LASTMA/FRSC,
NRSA, KeNHA/NTSA, TANROADS, AGEROUTE, SECAA, ZINARA, Roads
Authority Namibia/Botswana TMC, ANE, ERA, etc.), official pages
opened where a portal was claimed. Aggregator counts
(Argos/GodsView/Windy) were never used as official evidence.
Enforcement/ANPR/safe-city systems excluded on purpose;
internal control-room CCTV is not a public feed. Reachable is
not licensed; licence UNVERIFIED on every row. No scraping past
terms/login/captcha, no face/plate, no signup. Stills would be
NEAR-LIVE_STILL, never live video.

## Result — counts parts-sum

| Class | Count |
|---|---|
| WIRED_KEYLESS | 0 |
| CATALOG_OFFICIAL_LINK | 1 |
| KEYED_OR_AGREEMENT_FADED | 0 |
| NO_DATA_GAP (searched evidence) | 49 |
| **Total hunted** | **50** |

Africa after integration: 51 total = 0 wired + 2 catalog
(SANRAL South Africa existing + ADM Morocco new) + 0 faded +
49 gap. Parts sum 51.

## Catalog (1 new)

- **Morocco — ADM Autoroutes du Maroc, ADM Trafic**
  (`https://admtrafic.ma`, LINK_OUT). ADM's own site/press
  material links admtrafic.ma as its traffic-state service;
  ADM Trafic app listing states webcams at main toll plazas
  plus real-time traffic on the ~1,800 km motorway network.
  No documented keyless API; image licence UNVERIFIED.
  Owed before any embed: confirm webcams are on the web
  service (not app-only) and ADM image terms.

## Rechecked existing catalog

- **South Africa — SANRAL i-TRAFFIC** (not a gap row, not
  recounted): official FAQ opened Dec 29 — camera images for
  Gauteng/Western Cape/KwaZulu-Natal national roads on the
  portal; recorded footage POPIA-restricted, released only to
  SAPS. Stays CATALOG_OFFICIAL_LINK, no open API, not wired.

## Near-misses kept as gap (honest)

- **Nigeria**: LASTMA drone/aerial traffic advisories found
  only on `lastmahq.com`, domain ownership UNVERIFIED
  (official site is `lastma.lagosstate.gov.ng`, no camera
  portal verified). Lagos ANPR/ITS is enforcement. Gap until
  official-domain camera page is verified.
- **Lesotho**: Econet Telecom Lesotho `webcast.etl.co.ls`
  live traffic cameras (Maseru/border posts) is a private
  telecom service; Roads Directorate partnership/terms
  UNVERIFIED. Not catalog-official.
- **Tunisia / Algeria**: real-time traffic pages exist
  (Tunisie Autoroutes; ADA) but cameras are internal
  surveillance feeding control posts. No public camera view.
- **Mauritius is not in the 177 spine** (also absent: Cabo
  Verde, Comoros, Seychelles, São Tomé and Príncipe). Lead
  only: Mauritius Telecom "myt traffic watch" live cameras +
  police traffic info; Safe City is enforcement. Integrator/
  owner decision owed on supplemental spine rows — not
  counted here.

## Gap 49 (searched evidence per row in `src/worldcams2-af.ts`)

Algeria, Tunisia, Egypt, Libya, W. Sahara, Nigeria, Ghana,
Senegal, Côte d'Ivoire, Cameroon, Mali, Mauritania, Niger,
Burkina Faso, Benin, Togo, Guinea, Guinea-Bissau, Liberia,
Sierra Leone, Gambia, Chad, Central African Rep., Congo,
Dem. Rep. Congo, Gabon, Eq. Guinea, Kenya, Tanzania, Uganda,
Rwanda, Burundi, Ethiopia, Eritrea, Djibouti, Somalia,
Somaliland, Sudan, S. Sudan, Angola, Zambia, Zimbabwe,
Botswana, Namibia, Lesotho, eSwatini, Mozambique, Malawi,
Madagascar.

Dominant pattern: cameras exist but are enforcement
(Ghana TraffiTech-GH, Rwanda, Zimbabwe STMS, Botswana GGTMC,
Gabon/Burkina Faso/Côte d'Ivoire video-verbalisation, Egypt/
Kenya/Cameroon speed+plate systems, Zambia RTSA AI) or
internal surveillance (Algeria ADA, Tunisia STA, Angola
Luanda, Uganda KCCA centre, Ethiopia police command centre).
None publishes a keyless monitoring feed or a free-key
developer programme that search could verify — hence 0 wired
and 0 faded, not a missed key queue.

## Files

- `src/worldcams2-af.ts` — 50 rows, counts/problems helpers,
  `AF_CAM_OVERRIDES` in research2928 OV tuple shape.
- `netlify/functions/mti6-proxy-worldcams2-af.mjs` — honestly
  empty: `WORLDCAMS2_AF_ACTIONS = []`, handler returns null.
  No new keyless leg exists; no endpoint invented.
- `scripts/worldcams2-af-test.mjs` — scoped test.
- This doc.

## Shared changes for integrator (not done here)

1. `src/research2928-worldcams.ts` OV: add Morocco catalog
   row from `AF_CAM_OVERRIDES`; optionally replace the 49
   UNKNOWN gap defaults with the named-authority rows (class
   stays G). Counts then: Africa catalog 1→2, gap 50→49;
   world catalog 14→15, gap 145→144, total still 179.
2. No gateway dispatch, guard, census, or count-pin change:
   **0 new actions** (action names: none).
3. Panel: lazy-import `worldcams2-af` only if showing hunt
   evidence; Morocco badge CATALOG_OFFICIAL_LINK/LINK_OUT.

## Owed

- Morocco ADM: web-vs-app webcam confirm + image terms.
- Nigeria LASTMA official-domain camera-page probe;
  Lesotho Econet partnership/terms probe.
- Supplemental-spine decision: Mauritius (+ Cabo Verde,
  Comoros, Seychelles, São Tomé and Príncipe) absent from
  the 177 geo spine.
- Re-hunt trigger: any authority above publishing a public
  camera portal/API (several ITS programmes are mid-rollout).
