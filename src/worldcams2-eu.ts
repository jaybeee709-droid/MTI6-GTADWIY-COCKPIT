/* Lane D world cameras (owner Dec 29 2026): Europe +
 * Antarctica NO_DATA_GAP hunt (19) + probe of all 10
 * KEYED_OR_AGREEMENT_FADED + 14 CATALOG_OFFICIAL_LINK rows
 * for keyless lawful wiring promotion. Evidence dated
 * 2026-12-29. Reachable is not licensed: licence carried
 * per row, UNVERIFIED where only a portal was confirmed.
 * Stills NEAR-LIVE_STILL, never live video. No scraping,
 * login, captcha bypass, signup, private/enforcement
 * cameras, or ID/plate/face tracking. UNKNOWN never zero;
 * DISCOVERED != VERIFIED != SUPPORTED. Integrator applies
 * these overrides to research2928-worldcams.ts (shared file
 * untouched here) and lazy-loads this module. */
import type { WorldCamClass, WorldCamLabel, WorldCamRegion } from './research2928-worldcams';

export type WorldCam2Origin = 'EU_AN_GAP' | 'FADED_PROBE' | 'CATALOG_PROBE';
export interface WorldCam2Row {
  country: string; region: WorldCamRegion; origin: WorldCam2Origin;
  from: WorldCamClass; cls: WorldCamClass; provider: string;
  url: string; licence: string; label: WorldCamLabel;
  note: string; action: string | null; evidenceDate: '2026-12-29';
}
export const WORLDCAMS2_EU_NEW_ACTIONS = ['cameras.norway'] as const;
export const WORLDCAMS2_EU_CAN_EXECUTE = false as const;

/* [country, region, origin G/F/C, from W/C/K/G, to W/C/K/G,
 * provider, url, licence, label S/H/L/M/N, note, action?] */
type R = [string, WorldCamRegion, string, string, string, string, string, string, string, string, string?];
const ROWS: R[] = [
  /* --- Europe + Antarctica gaps (19) --- */
  ['Russia', 'EU', 'G', 'G', 'G', 'Avtodor (operational/enforcement)', 'UNKNOWN', 'UNVERIFIED — no open camera licence found', 'N', 'Searched 2026-12-29: Avtodor cameras are operational/AI incident+violation detection; no official open camera API/licence. Aggregator counts prove nothing. Enforcement/internal excluded.'],
  ['Belarus', 'EU', 'G', 'G', 'G', 'State Customs Committee / traffic police (enforcement)', 'UNKNOWN', 'UNVERIFIED', 'N', 'Searched 2026-12-29: cameras found are enforcement (speed/phone/seatbelt/red-light); Brest border camera only via third-party aggregator, no official public portal/licence verified.'],
  ['Ukraine', 'EU', 'G', 'G', 'G', 'National Police / Ministry of Internal Affairs', 'UNKNOWN', 'Enforcement-location dataset only; no image licence', 'N', 'Searched 2026-12-29: open dataset lists speed-camera locations (enforcement, plates) — not public imagery, never wired. Border webcams off since 2022-02-24 for war/security.'],
  ['Hungary', 'EU', 'G', 'G', 'C', 'Magyar Közút / Útinform', 'https://utinform.hu/en', 'Camera images UNVERIFIED; NAP DATEX events CC BY 4.0 (does not cover stills)', 'L', 'Promoted gap->catalog 2026-12-29: official Útinform portal publishes camera stills (492 reported); link out only, do not wire stills until Magyar Közút confirms image terms.'],
  ['Moldova', 'EU', 'G', 'G', 'C', 'Border Police (Poliția de Frontieră)', 'https://border.gov.md/camere-web', 'UNVERIFIED — link-out only', 'L', 'Promoted gap->catalog 2026-12-29: official Border Police webcams + waiting times at crossings (entry/exit), checked Dec 2026. No reuse licence/API verified.'],
  ['Romania', 'EU', 'G', 'G', 'G', 'CNAIR', 'UNKNOWN', 'UNVERIFIED — no public camera licence', 'N', 'Searched 2026-12-29: e-SIGUR fixed speed enforcement + vignette ANPR excluded; tunnel/ITS cameras operational/internal. No public official camera-image feed verified.'],
  ['Latvia', 'EU', 'G', 'G', 'G', 'Latvijas Valsts ceļi / transportdata.gov.lv NAP', 'https://www.transportdata.gov.lv/lv/katalogs', 'NAP data CC0 reported; no camera dataset verified', 'N', 'Searched 2026-12-29: NAP distributions are roadworks/accidents/obstacles etc., registration+subscription for API; no public traffic-camera dataset confirmed. Enforcement/average-speed excluded. Stays gap, not faded — no camera dataset to tap for.'],
  ['Albania', 'EU', 'G', 'G', 'G', 'ARRSH / National Traffic Monitoring Center', 'UNKNOWN', 'UNVERIFIED', 'N', 'Searched 2026-12-29: highway ANPR/PTZ monitoring is police/operations-facing, violation detection; no open still/stream endpoint exposed. Enforcement/internal excluded.'],
  ['Netherlands', 'EU', 'G', 'G', 'G', 'NDW / Rijkswaterstaat', 'https://opendata.ndw.nu/', 'NDW DATEX CC0; photos/video/images excepted, reuse needs express permission', 'N', 'Searched 2026-12-29: Rijkswaterstaat stops public livestreams from 26 cameras on 2026-12-31 (AIVD/MIVD cyber advice, no operational necessity). Expiring + images unlicensed — stays gap, do not wire/copy.'],
  ['Portugal', 'EU', 'G', 'G', 'G', 'Via Verde / Brisa / Infraestruturas de Portugal', 'UNKNOWN', 'No image terms published; reuse needs written agreement', 'N', 'Searched 2026-12-29: concessionaire motorway stills exist (83 reported) but no official camera portal URL or image licence verified; unofficial wrappers reachable != licensed. Stays gap.'],
  ['N. Cyprus', 'EU', 'G', 'G', 'G', 'UNKNOWN (enforcement rollout reported)', 'UNKNOWN', 'UNVERIFIED', 'N', 'Searched 2026-12-29: 150 AI enforcement cameras announced Aug 2025 (speed/phone/seatbelt) — enforcement excluded; no official public traffic-camera portal/licence verified. Republic of Cyprus sources do not cover it.'],
  ['Cyprus', 'EU', 'G', 'G', 'G', 'Traffic4Cyprus NAP / Public Works Department', 'https://traffic4cyprus.org.cy', 'CC BY reported for road events; no camera dataset', 'N', 'Searched 2026-12-29: official NAP publishes events/congestion/weather DATEX; no public camera feed. Enforcement/ANPR excluded.'],
  ['Bosnia and Herz.', 'EU', 'G', 'G', 'C', 'BIHAMK', 'https://bihamk.ba/spi/kamere', 'UNVERIFIED — link-out only', 'L', 'Promoted gap->catalog 2026-12-29: BIHAMK publishes road/border-crossing cameras. No open image licence/API verified; JP Autoceste FBiH / JP Autoputevi RS are operators, BIHAMK is the public portal.'],
  ['North Macedonia', 'EU', 'G', 'G', 'G', 'PESR / Safe City (enforcement)', 'UNKNOWN', 'UNVERIFIED', 'N', 'Searched 2026-12-29: Safe City cameras are enforcement (speed/red-light/registration) excluded; PESR shows no public camera-image feed.'],
  ['Serbia', 'EU', 'G', 'G', 'C', 'AMSS (Auto-Moto Savez Srbije) / MUP border cameras', 'https://www.amss.org.rs/na-putu/stanje-na-putu/strana/kamere', 'UNVERIFIED — link-out only', 'L', 'Promoted gap->catalog 2026-12-29: AMSS public camera page + kamere.amss.org.rs border cameras (Bulgarian MFA pointed to it Jan 2026). Putevi Srbije highway surveillance/toll/plate systems internal/enforcement excluded. No licence/API — never wire undocumented endpoints.'],
  ['Montenegro', 'EU', 'G', 'G', 'C', 'Monteput / Interior Ministry border cameras', 'https://monteput.me/live-stream/', 'UNVERIFIED — link-out only', 'L', 'Promoted gap->catalog 2026-12-29: Monteput Sozina tunnel + Smokovac/Mateševo motorway cameras; MUP border cameras at kamere.mup.gov.me (clips renewed ~10 min, never call live video). No reuse licence/API verified.'],
  ['Kosovo', 'EU', 'G', 'G', 'G', 'Ministry of Internal Affairs / National Centre for Border Management', 'https://mpb.rks-gov.net/', 'UNVERIFIED', 'N', 'Searched 2026-12-29: official MPB page verified for border waiting times/queues only; camera images not verified as official/public (third-party aggregators only). Static radars enforcement excluded. Stays gap.'],
  ['Fr. S. Antarctic Lands', 'AN', 'G', 'G', 'G', 'TAAF / IPEV (research stations)', 'https://institut-polaire.fr/en/', 'UNVERIFIED for any webcam; no traffic licence', 'N', 'Searched 2026-12-29: no road/traffic network or traffic authority; Dumont d’Urville/Concordia are research stations, all-sky science cameras CC BY 4.0 planned — not traffic coverage. Stays traffic gap.'],
  ['Antarctica', 'AN', 'G', 'G', 'G', 'Australian Antarctic Division / USAP (research stations)', 'https://www.antarctica.gov.au/antarctic-operations/webcams/', 'Station stills link-out only; no traffic licence', 'N', 'Searched 2026-12-29: no traffic network/authority. AAD station webcams (Mawson/Casey/Davis/Macquarie/Nuyina) stills ~3 min bandwidth, never live video; USAP McMurdo/South Pole/Palmer link-only. Research webcams must not be mislabelled traffic — stays traffic gap, link noted separately.'],
  /* --- Faded probes (10): keyed stays faded owner-tap --- */
  ['Norway', 'EU', 'F', 'K', 'W', 'Statens vegvesen (OGC API Features CCTV view)', 'https://ogckart-sn1.atlas.vegvesen.no/ogc/features/v1/collections/datex_3_1:CctvSimple_v2/items', 'NLOD 2.0 (CCTV DATEX dataset)', 'S', 'PROMOTED faded->wired keyless CONFIGURED_UNTESTED 2026-12-29: official Vegvesen OGC collection publicly returned camera records dated 2026-12-29 with STILL_IMAGE_URL on kamera.atlas.vegvesen.no; DATEX node itself needs account. Integrator dated probe must confirm no-auth intended public access; 401/403 or contrary terms = revert to faded. Stills only, faulty cameras dropped, HLS not embedded.', 'cameras.norway'],
  ['Sweden', 'EU', 'F', 'K', 'K', 'Trafikverket', 'https://api.trafikinfo.trafikverket.se/', 'CC0 1.0 reported; portal licence page unconfirmed Dec 2026', 'S', 'Probe 2026-12-29: Camera object needs free account/API key; no keyless lawful route. Stays faded owner-tap queue.'],
  ['Austria', 'EU', 'F', 'K', 'K', 'ASFINAG Content Portal', 'https://contentportal.asfinag.at/about', 'CC BY 4.0 + ASFINAG supplementary terms', 'S', 'Probe 2026-12-29: registration required for webcam DATA_ITEM interface. Stays faded owner-tap queue.'],
  ['Denmark', 'EU', 'F', 'K', 'K', 'Vejdirektoratet NAP / Dataudveksleren', 'https://nap.vd.dk', 'CC BY 4.0 traffic reports; camera distribution credentialed if any', 'S', 'Probe 2026-12-29: public highway camera access removed during 2024 for IT security; trafikkort has no webcam layer. Faded only as NAP inquiry — camera distribution may no longer be public at all. Owner-tap queue.'],
  ['Estonia', 'EU', 'F', 'K', 'K', 'Transpordiamet Tark Tee', 'https://andmed.eesti.ee/api/datasets/slug/teekaamerate-pildid', 'CC BY 4.0 (dataset metadata)', 'S', 'Probe 2026-12-29: DATEX distribution needs registration + approved API key. Third-party keyless backend claims conflict — reachable/undocumented != licensed, never wire. Stays faded owner-tap queue.'],
  ['Czechia', 'EU', 'F', 'K', 'K', 'ŘSD / NDIC mobilitydata', 'https://mobilitydata.rsd.cz', 'Contract free of charge; some CC BY 4.0', 'S', 'Probe 2026-12-29: registration/terms/subscription required; specific camera dataset still unconfirmed. Stays faded owner-tap queue.'],
  ['Poland', 'EU', 'F', 'K', 'K', 'GDDKiA Krajowy Punkt Dostępowy', 'https://kpd.gddkia.gov.pl/index.php/en/homepage/', 'NAP terms UNVERIFIED', 'S', 'Probe 2026-12-29: DATEX registration required; camera dataset unconfirmed. Stays faded owner-tap queue.'],
  ['Slovenia', 'EU', 'F', 'K', 'K', 'DARS / NCUP promet.si NAP', 'https://www.promet.si/en/plugins-for-developers', 'CC BY-SA 4.0 reported (camera dataset)', 'S', 'Probe 2026-12-29: NAP B2B needs registration, dataset permission approval, OAuth2 (431 cameras in snapshot reported). Licence does not remove account gate. Stays faded owner-tap queue.'],
  ['South Korea', 'AS', 'F', 'K', 'K', 'MOLIT / ITS open API', 'https://www.data.go.kr/data/15040466/openapi.do', 'Public Nuri Type 1 (attribution)', 'H', 'Probe 2026-12-29: data.go.kr account + usage application + service key required. HLS only if official record supplies it after key. Stays faded owner-tap queue.'],
  ['Australia', 'OC', 'F', 'K', 'K', 'Transport for NSW / QLDTraffic', 'https://opendata.transport.nsw.gov.au/data/dataset/?tags=live+traffic', 'CC BY 4.0', 'S', 'Probe 2026-12-29: NSW Live Traffic Cameras GeoJSON needs free Open Data Hub account/API key (existing cameras.nsw, key stored, dated probe owed). Undocumented livetarffic feed never used to bypass documented key route. QLD register-by-email, VIC key, WA decommissioned reported, SA/NT/ACT none verified. Stays faded owner-tap queue.', 'cameras.nsw'],
  /* --- Catalog probes (14) --- */
  ['Ireland', 'EU', 'C', 'C', 'C', 'Transport Infrastructure Ireland', 'https://data.tii.ie/', 'CC BY 4.0 datasets; camera dataset unverified', 'L', 'Probe 2026-12-29: DATEX feeds interrupted/undependable, restoration under assessment; Dublin/TII GraphQL backend undocumented — reachable != licensed. Stays catalog link-out.'],
  ['Croatia', 'EU', 'C', 'C', 'K', 'HAK / Hrvatske ceste via NPT', 'https://www.promet-info.hr/en/datasets', 'HC Open Licence; HAK licence provided free of charge', 'S', 'RECLASSIFIED catalog->faded 2026-12-29: HAK/HC camera GeoJSON/DATEX datasets state basic+bearer authentication (b2b.promet-info.hr). Auth-gated = owner-tap queue, never keyless wiring.'],
  ['Luxembourg', 'EU', 'C', 'C', 'C', 'CITA Administration des ponts et chaussées', 'https://data.public.lu/en/datasets/cita-cameras-autoroute/', 'CC0 camera locations (updated 2022-08-12); pictures © CITA', 'M', 'Probe 2026-12-29: location catalogue CC0 only; pictures not licensed. Stays catalog LOCATION_ONLY.'],
  ['France', 'EU', 'C', 'C', 'C', 'Bison Futé / DIR', 'https://www.data.gouv.fr/fr/datasets/evenements-routiers-sur-le-reseau-routier-national-non-concede/', 'Licence Ouverte 2.0 (events/flow); camera images unlicensed nationally', 'L', 'Probe 2026-12-29: Bison Futé map camera layer link-only (embedding prohibited per legal notices); Lyon Métropole Criter cameras Licence Ouverte 2.0 are local only, not national coverage. Stays catalog.'],
  ['Germany', 'EU', 'C', 'C', 'C', 'Autobahn GmbH des Bundes', 'https://autobahn.api.bund.dev/', 'Traffic data GeoNutzV reported; no camera licence to wire', 'N', 'Probe 2026-12-29: keyless API webcam service EMPTY_UPSTREAM on probed roads Sep-Nov 2026 — empty is not zero forever. Hamburg images withdrawn legally (locations DL-DE-BY 2.0); BayernInfo images may not be redistributed. Stays catalog.'],
  ['Belgium', 'EU', 'C', 'C', 'C', 'Vlaams Verkeerscentrum / Brussels Mobility / SPW PEREX', 'https://www.verkeerscentrum.be/camerabeelden', 'No explicit camera-image reuse licence verified Dec 2026', 'L', 'Probe 2026-12-29: Flanders camera portal public to view; DATEX event licences do not cover images; Wallonia/Brussels separate. Link-out only, stays catalog.'],
  ['Italy', 'EU', 'C', 'C', 'C', 'ANAS / ASPI Autostrade', 'https://www.stradeanas.it/anas_vai/getevents?single_data=EVENTI_ALL', 'Terms UNVERIFIED (© ANAS)', 'L', 'Probe 2026-12-29: events JSON reachable, no reuse licence, no public camera feed verified. Link-out only, never scrape. Stays catalog.'],
  ['Greece', 'EU', 'C', 'C', 'C', 'Hellenic NAP (nap.gov.gr)', 'https://nap.gov.gr/', 'Per-dataset, accredited providers', 'L', 'Probe 2026-12-29: no public camera dataset verified; new AI cameras enforcement/ANPR excluded. Stays catalog.'],
  ['Switzerland', 'EU', 'C', 'C', 'C', 'FEDRO/ASTRA Traffic Data Platform', 'https://www.astra.admin.ch/astra/de/home/dokumentation/daten-informationsprodukte/verkehrsdaten.html', 'FEDRO terms; service data registration/access code', 'L', 'Probe 2026-12-29: counters/alerts/truck parking only; motorway video for traffic centres/police, no public camera-image feed. Stays catalog.'],
  ['Slovakia', 'EU', 'C', 'C', 'C', 'Slovenská správa ciest / NDS', 'https://www.zjazdnost.sk', 'UNVERIFIED', 'L', 'Probe 2026-12-29: SSC road conditions/restrictions; NDS motorway map camera pictures with capture time reported; no camera API/licence verified. Vignette enforcement cameras excluded. Stays catalog link-out.'],
  ['Bulgaria', 'EU', 'C', 'C', 'C', 'Road Infrastructure Agency (datasheet.api.bg)', 'https://datasheet.api.bg', 'UNVERIFIED — no reuse licence published', 'L', 'Probe 2026-12-29: DATEX events reachable no registration, but no licence and no public camera feed; traffic.api.bg average-speed/weather API is not public images. Enforcement/vignette excluded. Stays catalog.'],
  ['Lithuania', 'EU', 'C', 'C', 'C', 'Via Lietuva (eismoinfo.lt)', 'https://eismoinfo.lt/cameras', 'Photo licence UNVERIFIED; open-data statement does not list camera photos', 'L', 'Probe 2026-12-29: public camera portal; website backend reachable/keyless but undocumented — reachable != licensed, never wire until Via Lietuva confirms statement covers photos. Stays catalog.'],
  ['Japan', 'AS', 'C', 'C', 'C', 'JARTIC / NEXCO / MLIT', 'https://www.jartic.or.jp/', 'No unified official camera API verified', 'L', 'Probe 2026-12-29: fragmented across JARTIC/NEXCO East-Central-West/Metropolitan Expressway/MLIT/prefectures; traffic-volume WFS is not an image licence. Link-out only, never scrape session-gated pages. Stays catalog.'],
  ['South Africa', 'AF', 'C', 'C', 'C', 'SANRAL i-TRAFFIC', 'https://www.i-traffic.co.za/faq', 'No open camera API; recorded footage POPIA-restricted; events API keyed', 'L', 'Probe 2026-12-29: i-TRAFFIC events API requires key; no lawful camera dataset offered. Stays catalog link-out.'],
];
const CLS: Record<string, WorldCamClass> = {
  W: 'WIRED_KEYLESS', C: 'CATALOG_OFFICIAL_LINK',
  K: 'KEYED_OR_AGREEMENT_FADED', G: 'NO_DATA_GAP',
};
const LAB: Record<string, WorldCamLabel> = {
  S: 'NEAR-LIVE_STILL', H: 'HLS_LINK', L: 'LINK_OUT', M: 'LOCATION_ONLY', N: 'NONE',
};
const ORG: Record<string, WorldCam2Origin> = {
  G: 'EU_AN_GAP', F: 'FADED_PROBE', C: 'CATALOG_PROBE',
};
export const WORLDCAMS2_EU_ROWS: WorldCam2Row[] = ROWS.map((r) => ({
  country: r[0], region: r[1], origin: ORG[r[2]], from: CLS[r[3]], cls: CLS[r[4]],
  provider: r[5], url: r[6], licence: r[7], label: LAB[r[8]], note: r[9],
  action: r[10] ?? null, evidenceDate: '2026-12-29',
}));
export function worldcams2EuCounts() {
  const byClass: Record<string, number> = {};
  const byOrigin: Record<string, number> = {};
  const byRegion: Record<string, number> = {};
  for (const r of WORLDCAMS2_EU_ROWS) {
    byClass[r.cls] = (byClass[r.cls] ?? 0) + 1;
    byOrigin[r.origin] = (byOrigin[r.origin] ?? 0) + 1;
    byRegion[r.region] = (byRegion[r.region] ?? 0) + 1;
  }
  return { total: WORLDCAMS2_EU_ROWS.length, byClass, byOrigin, byRegion,
    promoted: WORLDCAMS2_EU_ROWS.filter((r) => r.from !== r.cls).map((r) => r.country),
    ownerTap: WORLDCAMS2_EU_ROWS.filter((r) => r.cls === 'KEYED_OR_AGREEMENT_FADED').map((r) => r.country),
    gaps: WORLDCAMS2_EU_ROWS.filter((r) => r.cls === 'NO_DATA_GAP').map((r) => r.country) };
}
export function worldcams2EuProblems(): string[] {
  const p: string[] = [];
  const seen = new Set<string>();
  for (const r of WORLDCAMS2_EU_ROWS) {
    if (seen.has(r.country)) p.push(`duplicate ${r.country}`);
    seen.add(r.country);
    if (!r.licence || !r.note.includes('2026')) p.push(`undated/unlicensed ${r.country}`);
    if (r.cls === 'CATALOG_OFFICIAL_LINK' && r.url === 'UNKNOWN') p.push(`catalog without url ${r.country}`);
    if (r.cls === 'WIRED_KEYLESS' && !r.action) p.push(`wired without action ${r.country}`);
    if (r.cls === 'KEYED_OR_AGREEMENT_FADED' && !/queue|registration|account|key|auth/i.test(r.note))
      p.push(`faded without queue reason ${r.country}`);
    if (r.label === 'NEAR-LIVE_STILL' && r.cls === 'NO_DATA_GAP') p.push(`gap labelled still ${r.country}`);
  }
  const c = worldcams2EuCounts();
  const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
  if (sum(c.byClass) !== c.total) p.push('class parts do not sum to total');
  if (sum(c.byOrigin) !== c.total) p.push('origin parts do not sum to total');
  if (c.total !== 43) p.push(`scope ${c.total} != 43 (19 gap + 10 faded + 14 catalog)`);
  if ((c.byOrigin.EU_AN_GAP ?? 0) !== 19) p.push('EU+AN gap scope != 19');
  if ((c.byOrigin.FADED_PROBE ?? 0) !== 10) p.push('faded probe scope != 10');
  if ((c.byOrigin.CATALOG_PROBE ?? 0) !== 14) p.push('catalog probe scope != 14');
  return p;
}
