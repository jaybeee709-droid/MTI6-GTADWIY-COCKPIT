# World cameras Lane D — Europe + Antarctica gaps, faded/catalog probes (2026-12-29)

Owner Dec 29 2026: whole-world traffic cameras. Lane D scope, evidence dated
2026-12-29, `browser.search`/`browser.open` only — no scraping, login, captcha
bypass, signup, or key fetching. Reachable is not licensed; licence state per
row; stills are NEAR-LIVE_STILL, never live video; HLS only where the official
record supplies it and terms allow (none embedded here). No private/enforcement
cameras, no face/plate/identity tracking. UNKNOWN is never zero;
DISCOVERED ≠ VERIFIED ≠ SUPPORTED. Execution DISABLED (`CAN_EXECUTE = false`),
IndexedDB v3 untouched, main untouched.

## Counts (parts = sum)

Base `research2928-worldcams.ts` at 676d4b0: spine 177 + 2 supplemental = 179;
Europe 41, Antarctica 2; Europe NO_DATA_GAP 17, Antarctica NO_DATA_GAP 2;
KEYED_OR_AGREEMENT_FADED 10, CATALOG_OFFICIAL_LINK 14 (all regions).

Lane D scoped rows: 19 (EU+AN gaps) + 10 (faded probes) + 14 (catalog probes)
= **43**. Resulting classes: wired 1 + catalog 18 + faded 10 + gap 14, i.e.
**1 + 18 + 10 + 14 = 43**.

- Promoted gap→catalog (5): Hungary, Moldova, Bosnia and Herz., Serbia, Montenegro.
- Promoted faded→wired keyless CONFIGURED_UNTESTED (1): Norway (`cameras.norway`).
- Reclassified catalog→faded (1): Croatia (auth-gated datasets).
- Everything else unchanged in class, with dated probe evidence.

## Europe + Antarctica gap hunt (19)

| Country | Result | Provider / official link | Licence | Evidence 2026-12-29 |
|---|---|---|---|---|
| Russia | NO_DATA_GAP | Avtodor (operational/enforcement) | UNVERIFIED | Cameras operational/AI incident+violation; no open API/licence; aggregators prove nothing. |
| Belarus | NO_DATA_GAP | Customs/traffic police (enforcement) | UNVERIFIED | Enforcement only; Brest border cam aggregator-only, no official portal verified. |
| Ukraine | NO_DATA_GAP | National Police / MIA | Enforcement-location data only | Speed-camera location dataset ≠ imagery; border webcams off since 2022-02-24 (war/security). |
| Hungary | CATALOG_OFFICIAL_LINK | Magyar Közút / Útinform — https://utinform.hu/en | Images UNVERIFIED; DATEX events CC BY 4.0 (not stills) | Official portal stills (492 reported); link out, never wire stills unconfirmed. |
| Moldova | CATALOG_OFFICIAL_LINK | Border Police — https://border.gov.md/camere-web | UNVERIFIED, link-out | Official crossing webcams + waits, checked Dec 2026; no reuse licence/API. |
| Romania | NO_DATA_GAP | CNAIR | UNVERIFIED | e-SIGUR enforcement + vignette ANPR excluded; tunnel/ITS internal. |
| Latvia | NO_DATA_GAP | Latvijas Valsts ceļi / transportdata.gov.lv | NAP CC0 reported; no camera dataset | NAP = roadworks/accidents/obstacles, registration+subscription; no camera dataset to tap for — gap, not faded. |
| Albania | NO_DATA_GAP | ARRSH / National Traffic Monitoring Center | UNVERIFIED | ANPR/PTZ police/operations-facing; no open endpoint. |
| Netherlands | NO_DATA_GAP | NDW / Rijkswaterstaat | NDW CC0, images excepted | Public livestreams from 26 cameras stop 2026-12-31 (AIVD/MIVD advice); expiring + unlicensed images. |
| Portugal | NO_DATA_GAP | Via Verde / Brisa / Infraestruturas de Portugal | No image terms; written agreement needed | Concessionaire stills exist (83 reported); no official portal URL/licence verified; wrappers reachable ≠ licensed. |
| N. Cyprus | NO_DATA_GAP | Enforcement rollout reported | UNVERIFIED | 150 AI enforcement cameras (Aug 2025) excluded; no public portal verified. |
| Cyprus | NO_DATA_GAP | Traffic4Cyprus NAP | CC BY events; no camera dataset | Events/congestion/weather DATEX only; enforcement excluded. |
| Bosnia and Herz. | CATALOG_OFFICIAL_LINK | BIHAMK — https://bihamk.ba/spi/kamere | UNVERIFIED, link-out | Road/border cameras published; no licence/API. |
| North Macedonia | NO_DATA_GAP | PESR / Safe City | UNVERIFIED | Safe City = enforcement excluded; no public image feed. |
| Serbia | CATALOG_OFFICIAL_LINK | AMSS — https://www.amss.org.rs/na-putu/stanje-na-putu/strana/kamere | UNVERIFIED, link-out | AMSS + kamere.amss.org.rs border cams; Putevi Srbije surveillance internal/enforcement excluded. |
| Montenegro | CATALOG_OFFICIAL_LINK | Monteput — https://monteput.me/live-stream/ | UNVERIFIED, link-out | Sozina + Smokovac/Mateševo cams; MUP border clips ~10 min, never "live video". |
| Kosovo | NO_DATA_GAP | MIA / National Centre for Border Management — https://mpb.rks-gov.net/ | UNVERIFIED | Official page = waits/queues only; camera images aggregator-only; radars enforcement. |
| Fr. S. Antarctic Lands | NO_DATA_GAP (traffic) | TAAF / IPEV research stations | No traffic licence | No road network/authority; station science cameras are not traffic. |
| Antarctica | NO_DATA_GAP (traffic) | AAD https://www.antarctica.gov.au/antarctic-operations/webcams/ + USAP | Station stills link-out only | AAD stills ~3 min (bandwidth), never live video; research webcams ≠ traffic coverage. |

## Faded + catalog probe table (all 24)

| Country | From → To | Provider | Licence | Probe evidence 2026-12-29 |
|---|---|---|---|---|
| Norway | FADED → WIRED_KEYLESS (CONFIGURED_UNTESTED) | Statens vegvesen OGC API Features CCTV | NLOD 2.0 | Official OGC collection publicly returned records dated 2026-12-29, `STILL_IMAGE_URL` on kamera.atlas.vegvesen.no; DATEX node account-gated, not used. Dated preview probe must confirm no-auth intended access; 401/403/contrary terms = revert to faded. Stills only, faulty dropped, HLS not embedded. |
| Sweden | FADED → FADED | Trafikverket | CC0 1.0 reported | Camera object needs free account/API key. Owner-tap. |
| Austria | FADED → FADED | ASFINAG Content Portal | CC BY 4.0 + supplementary terms | Registration required. Owner-tap. |
| Denmark | FADED → FADED | Vejdirektoratet NAP | CC BY 4.0 reports; cameras credentialed if any | Public cameras removed 2024 (IT security); trafikkort no webcam layer; distribution may no longer be public. NAP inquiry owner-tap. |
| Estonia | FADED → FADED | Transpordiamet Tark Tee | CC BY 4.0 metadata | Registration + approved key; conflicting keyless-backend claims = reachable ≠ licensed. Owner-tap. |
| Czechia | FADED → FADED | ŘSD / NDIC mobilitydata | Contract free; some CC BY 4.0 | Registration/subscription; camera dataset unconfirmed. Owner-tap. |
| Poland | FADED → FADED | GDDKiA KPD | Terms UNVERIFIED | DATEX registration; camera dataset unconfirmed. Owner-tap. |
| Slovenia | FADED → FADED | DARS / NCUP promet.si | CC BY-SA 4.0 reported | Registration + permission + OAuth2; licence ≠ access. Owner-tap. |
| South Korea | FADED → FADED | MOLIT / ITS | Public Nuri Type 1 | data.go.kr account + application + key; HLS only post-key from official record. Owner-tap. |
| Australia | FADED → FADED | Transport for NSW | CC BY 4.0 | Free account/key (existing `cameras.nsw`, key stored, probe owed); undocumented feed never bypasses documented key route. QLD email, VIC key, WA decommissioned reported. Owner-tap. |
| Ireland | CATALOG → CATALOG | TII | CC BY 4.0 datasets | DATEX interrupted; undocumented GraphQL reachable ≠ licensed. Link-out. |
| Croatia | CATALOG → FADED | HAK / Hrvatske ceste NPT | HC Open Licence; HAK free | Camera GeoJSON/DATEX state basic+bearer auth (b2b.promet-info.hr). Owner-tap, never keyless. |
| Luxembourg | CATALOG → CATALOG | CITA | CC0 locations; pictures © CITA | LOCATION_ONLY; locations updated 2022-08-12. |
| France | CATALOG → CATALOG | Bison Futé / DIR | Licence Ouverte 2.0 events/flow | Map cameras link-only (embedding prohibited); Lyon Criter local-only exception. |
| Germany | CATALOG → CATALOG | Autobahn GmbH | No camera licence to wire | Keyless API webcam EMPTY_UPSTREAM Sep–Nov 2026 (empty ≠ zero forever); Hamburg images withdrawn; BayernInfo no redistribution. |
| Belgium | CATALOG → CATALOG | Vlaams Verkeerscentrum / PEREX / Brussels | No image reuse licence verified | Portal viewable; event licences ≠ image licence. Link-out. |
| Italy | CATALOG → CATALOG | ANAS / ASPI | Terms UNVERIFIED | Events JSON reachable, no licence/camera feed. Never scrape. |
| Greece | CATALOG → CATALOG | Hellenic NAP | Per-dataset accredited | No camera dataset; AI cameras enforcement excluded. |
| Switzerland | CATALOG → CATALOG | FEDRO/ASTRA | FEDRO terms, access code | Counters/alerts/parking; video internal to centres/police. |
| Slovakia | CATALOG → CATALOG | SSC zjazdnost.sk / NDS | UNVERIFIED | Road conditions + NDS map pictures reported; no API/licence; vignette enforcement excluded. |
| Bulgaria | CATALOG → CATALOG | RIA datasheet.api.bg | UNVERIFIED | Events reachable ≠ camera licence; no public camera feed. |
| Lithuania | CATALOG → CATALOG | Via Lietuva eismoinfo.lt | Photo licence UNVERIFIED | Backend reachable/keyless but undocumented — reachable ≠ licensed. Link-out. |
| Japan | CATALOG → CATALOG | JARTIC / NEXCO / MLIT | No unified camera API | Fragmented/session-gated; volume WFS ≠ image licence. Never scrape. |
| South Africa | CATALOG → CATALOG | SANRAL i-TRAFFIC | No open camera API; POPIA | Events API keyed; no lawful camera dataset. Link-out. |

Reachable ≠ licensed cases held back this lane: Estonia backend, Lithuania
backend, Ireland GraphQL, Australia undocumented feed, Hungary/Portugal/Belgium
image portals, Bulgaria events JSON, Italy events JSON.

## Files (this lane only)

- `src/worldcams2-eu.ts` — 43 scoped rows, counts/problems, `CAN_EXECUTE=false`.
- `netlify/functions/mti6-proxy-worldcams2-eu.mjs` — only new keyless leg
  `cameras.norway`, CONFIGURED_UNTESTED, host-pinned stills, 429/402 hard stop.
- `scripts/worldcams2-eu-test.mjs` — scoped test (counts, promotions, mock leg).
- `docs/WORLDCAMS2-EU-2026-12-29.md` — this file.

## Integrator owed (shared files untouched here)

1. Apply 7 class changes to `src/research2928-worldcams.ts` overrides:
   Hungary/Moldova/Bosnia and Herz./Serbia/Montenegro G→C (URLs above),
   Norway K→W with action `cameras.norway`, Croatia C→K; refresh notes/licences
   for the other 36 rows from `src/worldcams2-eu.ts`. Recompute census/matrix/
   count pins from rows — do not hand-assert (world totals shift: wired +1,
   catalog +4 net, faded 0 net, gap −5; verify by code).
2. Gateway dispatch: route `cameras.norway` → `handleWorldcams2EuLeg`;
   add to action census/matrix (new action, duplicates none existing).
3. Panel mount: lazy-load `src/worldcams2-eu.ts`; faded inert, catalog link-out,
   gap honest NO_DATA, Norway NEAR-LIVE_STILL.
4. Dated Deploy Preview probe of `cameras.norway` (limit 1): confirm 200
   no-auth, GeoJSON shape, image host; record date/result. On 401/403 or
   contrary terms, revert Norway to faded and remove dispatch.
5. Bundle ceiling unchanged — module is data-only/terse, lazy-loaded.

## Owner-tap queue (faded, 10)

Sweden, Austria, Denmark (NAP inquiry — cameras may be gone), Estonia, Czechia,
Poland, Slovenia, South Korea, Australia (NSW probe owed; QLD/VIC keys),
Croatia (new). Norway joins this queue only if the dated probe fails.

## Owed / unverified

- Norway probe + NLOD attribution display in panel.
- Netherlands: recheck after 2026-12-31 shutdown (expect gap confirmed).
- Portugal/Kosovo/Latvia: official camera portal/dataset still unverified.
- Czechia/Poland/Denmark: whether a camera dataset exists at all behind the gate.
- Antarctica/Fr. S. Antarctic Lands: station-webcam link-out is a separate
  non-traffic surface if owner wants it — never counted as traffic coverage.
- Whole-world cameras are NOT done: 14 scoped gaps remain, plus gaps outside
  this lane's regions in the base registry.
