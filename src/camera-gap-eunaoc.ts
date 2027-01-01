/* REPLAY 2027-01-01 onto c27e294: c27 camera-gap series supersedes counts (gap 129->53); rows historical Dec30, never re-add counts. */
/* Bot26/30 camera gap Europe/North America/Oceania hunt —
 * second pass, 2026-12-30.
 * Repo-first: ALREADY IN, not duplicated here —
 * src/worldcams2-eu.ts hunted the Europe+Antarctica spine
 * gaps and probed its faded/catalog rows Dec 29,
 * src/worldcams2-sa-na.ts hunted all 18 NA spine rows, and
 * src/worldcams2-as-oc.ts re-hunted all 7 OC spine rows
 * (Australia/Fiji/New Caledonia/New Zealand/Papua New
 * Guinea/Solomon Is./Vanuatu). Abbey Road, Vatican and
 * Klein Curaçao streams are already in
 * src/worlds/WorldGlobe-streams-data.ts.
 * This file adds only what those passes could not: places
 * absent from the 177-country spine in
 * src/research2928-worldcams.ts (Malta, Andorra, Monaco,
 * Liechtenstein, Faroe Islands, Isle of Man, Barbados,
 * Bermuda, Saint Lucia, Aruba, Grenada, Cayman Islands,
 * French Polynesia, Cook Islands, Samoa, Tuvalu, Kiribati,
 * Palau/Marshall Islands/Micronesia) and dated Dec 30
 * rechecks. Everything is DISCOVERED, faded/inert or
 * excluded: fetches nothing, embeds nothing, scrapes
 * nothing, signs up for nothing. Licence UNKNOWN = link-out
 * only until terms are read; a still is NEAR-LIVE_STILL,
 * never live video; UNKNOWN count is never zero.
 * Enforcement/ANPR/Safe-City/plate/face cameras are
 * excluded on purpose, never catalogued. Execution
 * DISABLED. */

export const CAMERA_GAP_EUNAOC_CAN_EXECUTE = false as const;
export const CAMERA_GAP_EUNAOC_DATE = '2026-12-30' as const;

export type CameraGapEunaocClass =
  | 'CATALOG_LINK_OUT_FADED'   // public page found; terms/licence unread
  | 'LEAD_UNVERIFIED'          // plausible, operator/portal unproven
  | 'GAP_NO_PUBLIC_FOUND'      // searched Dec 30, no public feed found
  | 'EXCLUDED_ENFORCEMENT';    // cameras exist, enforcement only

export interface CameraGapEunaocRow {
  id: string;
  region: 'EU' | 'NA' | 'OC';
  country: string;
  place: string;
  provider: string;
  cls: CameraGapEunaocClass;
  /** Faded = inert: tap explains, nothing fetches/embeds. */
  state: 'FADED_INERT' | 'EXCLUDED';
  label: 'LINK_OUT' | 'NEAR-LIVE_STILL' | 'NONE';
  url: string; // 'UNKNOWN' when no citable official/operator page
  cameraCount: string; // UNKNOWN unless operator states it
  licence: string;
  evidence: string; // what the Dec 30 search actually showed
  whatTurnsItOn: string;
}

const ON_LINK_OUT =
  'Integrator reads operator terms; if embed/API use is not expressly allowed it stays LINK_OUT faded. Brighten only after a dated probe of an authorized feed — never scrape, never derive stream URLs.';
const ON_GAP =
  'Nothing to turn on: re-hunt official road/tourism/weather/port portals only. Aggregator counts are not evidence and never brighten a row.';
const ON_EXCLUDED =
  'Never turns on. Enforcement/ANPR/plate/face systems are excluded even if a portal appears; only a separate public monitoring feed from the road authority could be re-hunted.';

export const CAMERA_GAP_EUNAOC: CameraGapEunaocRow[] = [
  /* ---- Europe (6) ---- */
  {
    id: 'eu2-andorra-mobilitat-webcams', region: 'EU', country: 'Andorra',
    place: 'CG-1/CG-2/CG-3, Port d’Envalira, Pas de la Casa, Spanish border',
    provider: 'Departament de Mobilitat (Govern d’Andorra) — Mobilitat Andorra app',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://play.google.com/store/apps/details?id=com.andornet.mobilitat',
    cameraCount: 'UNKNOWN — third-party pages claim 53 and 91; aggregator counts are not evidence; never zero',
    licence: 'UNKNOWN — no embed/API licence read; reachable is not licensed',
    evidence: 'Dec 30 search: official app listing (developer ANDORNET, support mobilitat@govern.ad) offers fixed Mobilitat.ad webcams to observe the road network live. Andorra is absent from the 177-country spine, so no prior row exists.',
    whatTurnsItOn: ON_LINK_OUT + ' Pin the official mobilitat.ad webcam page itself before any catalog promotion beyond the app listing.',
  },
  {
    id: 'eu2-liechtenstein-tourism-webcams', region: 'EU', country: 'Liechtenstein',
    place: 'Vaduz and alpine viewpoints (altitudes listed, places not all named)',
    provider: 'Liechtenstein Marketing — official tourism webcams',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://en.tourismus.li/webcams.html',
    cameraCount: 'UNKNOWN — page lists several altitude views; exact count not pinned',
    licence: 'UNKNOWN — official tourism page, no reuse/embed terms read',
    evidence: 'Dec 30 search: official tourism website of the Principality has a Webcams page with multiple live views. Absent from the spine; no traffic-camera portal found.',
    whatTurnsItOn: ON_LINK_OUT,
  },
  {
    id: 'eu2-isle-of-man-gov-webcams', region: 'EU', country: 'Isle of Man',
    place: 'Bungalow/A18 Mountain Road, Douglas, Peel, Ramsey, Port Erin, Castletown',
    provider: 'Isle of Man Government webcams (official page unpinned) via ManxGuide listing',
    cls: 'LEAD_UNVERIFIED', state: 'FADED_INERT', label: 'NONE',
    url: 'https://manxguide.com/isle-of-man-webcams/',
    cameraCount: 'UNKNOWN — listings claim 8–18; aggregator counts are not evidence',
    licence: 'UNKNOWN — government snapshot terms not read',
    evidence: 'Dec 30 search: gov.im homepage links a Webcams service and a guide describes government snapshot cameras reloading every 30 seconds (NEAR-LIVE_STILL at best) plus Manx Radio live video. The official webcam URL itself was not pinned in search results, so this stays a lead.',
    whatTurnsItOn: 'Pin the official gov.im webcam page first, then read its terms. ' + ON_LINK_OUT,
  },
  {
    id: 'eu2-faroe-islands-live', region: 'EU', country: 'Faroe Islands',
    place: 'Sandur (Sandoy), Gásadalur (Vágar) and other villages/towns',
    provider: 'Faroe Islands Live (Sp/F Lunnar, private operator)',
    cls: 'LEAD_UNVERIFIED', state: 'FADED_INERT', label: 'NONE',
    url: 'https://www.vision-environnement.com/en/webcam/iles-feroe/iles-feroe/5418-sandur/',
    cameraCount: 'UNKNOWN — aggregator claim of 80 is not evidence',
    licence: 'UNKNOWN — private operator, terms unread',
    evidence: 'Dec 30 search: private Faroe Islands Live app/site streams village webcams; named Sandur/Gásadalur pages credit faroeislandslive.com. No official road-authority camera portal found; absent from the spine.',
    whatTurnsItOn: 'Read the private operator terms and confirm a public operator page; otherwise stays a lead. ' + ON_LINK_OUT,
  },
  {
    id: 'eu2-monaco-infotrafic-gap', region: 'EU', country: 'Monaco',
    place: 'Principality road network',
    provider: 'Gouvernement de Monaco — infotrafic.mc (traffic state, no cameras found)',
    cls: 'GAP_NO_PUBLIC_FOUND', state: 'FADED_INERT', label: 'NONE',
    url: 'https://monservicepublic.gouv.mc/en/news/traffic-in-real-time-www.infotrafic.mc',
    cameraCount: 'UNKNOWN — never zero',
    licence: 'UNKNOWN — no camera feed to licence',
    evidence: 'Dec 30 search: official pages describe real-time colour-coded traffic state and works/parking maps, with no public camera images; only aggregator camera claims otherwise. Absent from the spine.',
    whatTurnsItOn: ON_GAP,
  },
  {
    id: 'eu2-malta-transport-cctv-excluded', region: 'EU', country: 'Malta',
    place: 'Malta and Gozo road network, ports and coastal areas',
    provider: 'Transport Malta — roads and traffic management CCTV',
    cls: 'EXCLUDED_ENFORCEMENT', state: 'EXCLUDED', label: 'NONE',
    url: 'https://www.transport.gov.mt/land/roads-and-traffic-management/cctv-3521',
    cameraCount: 'UNKNOWN',
    licence: 'n/a — excluded',
    evidence: 'Dec 30 search: Transport Malta CCTV Code of Practice (updated 01/12/2025) states surveillance is part of civil enforcement, images generally not disclosed for broadcast/reproduction. Private SkylineWebcams Malta traffic views exist separately and are not catalogued here. Malta is absent from the spine.',
    whatTurnsItOn: ON_EXCLUDED,
  },
  /* ---- North America (6) ---- */
  {
    id: 'na2-barbados-iwcp-network', region: 'NA', country: 'Barbados',
    place: 'Beaches, major routes/intersections and airport, island-wide',
    provider: 'IWCP (Island Wide Camera Platform), with NCC and Ministry of Transport & Works partnerships claimed',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://iwcpinc.com/about',
    cameraCount: 'UNKNOWN — operator claims 27 beach + 26 traffic cameras on one page and 75+ in its app; conflicting operator claims are not a pinned count',
    licence: 'UNKNOWN — private platform, embed/API terms unread; government partnership claims UNVERIFIED against an official page',
    evidence: 'Dec 30 search: operator About page calls IWCP Barbados’ first comprehensive live camera network (beaches/traffic/surf, 24/7) and names NCC/MTW partnerships. Barbados is absent from the NA spine rows.',
    whatTurnsItOn: ON_LINK_OUT + ' Verify the claimed government partnerships on an official .gov.bb page before calling any part of it official.',
  },
  {
    id: 'na2-bermuda-port-webcam', region: 'NA', country: 'Bermuda',
    place: 'Royal Naval Dockyard',
    provider: 'PTZtv Port Bermuda Webcam, in association with the National Museum of Bermuda',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://www.ptztv.live/port-bermuda-webcam/',
    cameraCount: 'UNKNOWN — one named dockyard camera; island total not stated',
    licence: 'UNKNOWN — commercial webcam operator, embed terms unread',
    evidence: 'Dec 30 search: operator page offers a 24/7 live HD dockyard stream produced with the National Museum of Bermuda. No Bermuda government traffic-camera portal found; absent from the spine.',
    whatTurnsItOn: ON_LINK_OUT,
  },
  {
    id: 'na2-saint-lucia-calabash-cove', region: 'NA', country: 'Saint Lucia',
    place: 'Bonaire Estate, Marisule, Gros Islet (northwest coast)',
    provider: 'Calabash Cove Resort & Spa live webcam',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://www.calabashcove.com/live-webcam',
    cameraCount: 'UNKNOWN — one named resort beach camera; island total not stated',
    licence: 'UNKNOWN — resort operator page, embed terms unread',
    evidence: 'Dec 30 search: resort’s own live-webcam page shows its beach/coast between Castries and Rodney Bay. No official Saint Lucia traffic/tourism camera portal found; absent from the spine.',
    whatTurnsItOn: ON_LINK_OUT,
  },
  {
    id: 'na2-aruba-tourism-live-webcams', region: 'NA', country: 'Aruba',
    place: 'Eagle Beach, Palm Beach and resort coast (Costa Linda, Amsterdam Manor, Playa Linda, Bucuti & Tara)',
    provider: 'Aruba Tourism Authority (aruba.com) live-webcams listing of resort cameras',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://www.aruba.com/uk/live-webcams-and-channels',
    cameraCount: 'UNKNOWN — official page names at least four resort webcams; exact count not pinned',
    licence: 'UNKNOWN per resort operator — tourism listing is not an embed licence',
    evidence: 'Dec 30 search: official aruba.com Live from Aruba page links resort live webcams; a Dec 2026 guide notes an official Aruba port webcam is still under development, so no port camera is claimed. Absent from the spine.',
    whatTurnsItOn: ON_LINK_OUT + ' Each resort camera needs its own operator terms; the tourism listing alone never brightens a row.',
  },
  {
    id: 'na2-grenada-grand-anse', region: 'NA', country: 'Grenada',
    place: 'Grand Anse Beach, Saint George’s',
    provider: 'SkylineWebcams Grand Anse camera, hosted at Dive Grenada (operator chain UNVERIFIED)',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://www.skylinewebcams.com/en/webcam/grenada/saint-georges/grand-anse-beach/grand-anse-beach-caribbean-sea.html',
    cameraCount: 'UNKNOWN — aggregator claim of 2 Grenada cameras is not evidence',
    licence: 'UNKNOWN — SkylineWebcams terms not read in this lane',
    evidence: 'Dec 30 search: named Grand Anse Beach live webcam page exists; a guide attributes hosting to Dive Grenada with SkylineWebcams publishing. No official Grenada camera portal found; absent from the spine.',
    whatTurnsItOn: ON_LINK_OUT,
  },
  {
    id: 'na2-cayman-seven-mile-beach', region: 'NA', country: 'Cayman Islands',
    place: 'Seven Mile Beach, Grand Cayman',
    provider: 'Christopher Columbus Condos stream via aggregators (operator page unpinned)',
    cls: 'LEAD_UNVERIFIED', state: 'FADED_INERT', label: 'NONE',
    url: 'https://overlookcams.com/cam/seven-mile-beach-grand-cayman/',
    cameraCount: 'UNKNOWN — aggregator claim of 6 beach cameras is not evidence',
    licence: 'UNKNOWN — condo operator terms unread',
    evidence: 'Dec 30 search: aggregators attribute a Seven Mile Beach live stream to Christopher Columbus Condos, but no operator or official Cayman page was pinned. Absent from the spine.',
    whatTurnsItOn: 'Pin the operator’s own page first; aggregator playback is never catalog evidence. ' + ON_LINK_OUT,
  },
  /* ---- Oceania (6) ---- */
  {
    id: 'oc2-french-polynesia-tahiti-ahonu', region: 'OC', country: 'French Polynesia',
    place: 'Mahina–Ahonu, Tahiti (Îles du Vent)',
    provider: 'Tahiti webcams via Vision-Environnement (operator UNVERIFIED)',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://www.vision-environnement.com/en/webcam/polynesie-francaise/iles-du-vent/ahonu/',
    cameraCount: 'UNKNOWN — aggregator claim of 4 French Polynesia cameras is not evidence',
    licence: 'UNKNOWN — network/operator terms not read',
    evidence: 'Dec 30 search: named Mahina–Ahonu live webcam page crediting Tahiti webcams, plus Faa‘a airport motel cameras via aggregators. No official French Polynesia camera portal found; absent from the 7-row OC spine.',
    whatTurnsItOn: ON_LINK_OUT,
  },
  {
    id: 'oc2-cook-islands-rarotonga', region: 'OC', country: 'Cook Islands',
    place: 'Muri Lagoon / Rarotonga Airport, Rarotonga; Tamanu Beach, Aitutaki (claimed)',
    provider: 'Rarotonga Sailing Club / Sails Restaurant host claimed via listings (UNVERIFIED)',
    cls: 'LEAD_UNVERIFIED', state: 'FADED_INERT', label: 'NONE',
    url: 'https://www.baysider.com/webcams/Cook_Islands/Rarotonga/',
    cameraCount: 'UNKNOWN — aggregator claim of 3 is not evidence',
    licence: 'UNKNOWN',
    evidence: 'Dec 30 search: listings describe a Muri Lagoon webcam from Rarotonga Sailing Club hosted by a restaurant site, and aggregators claim airport/Aitutaki cameras; no operator or official Cook Islands page was pinned. Absent from the OC spine.',
    whatTurnsItOn: 'Pin the sailing-club/restaurant operator page and read terms; otherwise stays a lead. ' + ON_LINK_OUT,
  },
  {
    id: 'oc2-samoa-apia-lead', region: 'OC', country: 'Samoa',
    place: 'Apia waterfront (claimed); Lalomanu, Upolu (claimed)',
    provider: 'EaseWeather / WeatherBug / Tiempo3 claimed via aggregator (UNVERIFIED)',
    cls: 'LEAD_UNVERIFIED', state: 'FADED_INERT', label: 'NONE',
    url: 'https://www.iplivecams.com/live-cams-countries/samoa/',
    cameraCount: 'UNKNOWN — aggregator listings are not evidence',
    licence: 'UNKNOWN per claimed operator',
    evidence: 'Dec 30 search: only aggregator pages claim Apia/Lalomanu webcams and named hosts; no Samoan government, tourism or operator camera page was pinned. Absent from the OC spine.',
    whatTurnsItOn: 'Find an operator page for one claimed camera before any catalog row. ' + ON_GAP,
  },
  {
    id: 'oc2-tuvalu-gap', region: 'OC', country: 'Tuvalu',
    place: 'Funafuti',
    provider: 'UNKNOWN',
    cls: 'GAP_NO_PUBLIC_FOUND', state: 'FADED_INERT', label: 'NONE',
    url: 'UNKNOWN',
    cameraCount: 'UNKNOWN — never zero',
    licence: 'UNKNOWN',
    evidence: 'Dec 30 search found no public webcam/traffic portal for Tuvalu — only aggregator country-index entries with no named camera. Absent from the OC spine; the gap is real, not a spine omission to hide.',
    whatTurnsItOn: ON_GAP,
  },
  {
    id: 'oc2-kiribati-gap', region: 'OC', country: 'Kiribati',
    place: 'Tarawa / Kiritimati',
    provider: 'UNKNOWN',
    cls: 'GAP_NO_PUBLIC_FOUND', state: 'FADED_INERT', label: 'NONE',
    url: 'UNKNOWN',
    cameraCount: 'UNKNOWN — never zero',
    licence: 'UNKNOWN',
    evidence: 'Dec 30 search found no named public camera for Kiribati — only aggregator category/country pages with no operator feed pinned. Absent from the OC spine.',
    whatTurnsItOn: ON_GAP,
  },
  {
    id: 'oc2-palau-marshall-micronesia-gap', region: 'OC', country: 'Palau / Marshall Islands / Micronesia',
    place: 'Koror–Ngerulmud / Majuro / Palikir (searched together, none found)',
    provider: 'UNKNOWN',
    cls: 'GAP_NO_PUBLIC_FOUND', state: 'FADED_INERT', label: 'NONE',
    url: 'UNKNOWN',
    cameraCount: 'UNKNOWN — never zero',
    licence: 'UNKNOWN',
    evidence: 'Dec 30 search found no public webcam portal for Palau, the Marshall Islands or the Federated States of Micronesia — results were aggregator homepages and unrelated pages. All three are absent from the OC spine; split this row if a future hunt finds one.',
    whatTurnsItOn: ON_GAP,
  },
];

export function cameraGapEunaocCounts() {
  const by = (c: CameraGapEunaocClass) =>
    CAMERA_GAP_EUNAOC.filter((r) => r.cls === c).length;
  const catalog = by('CATALOG_LINK_OUT_FADED');
  const lead = by('LEAD_UNVERIFIED');
  const gap = by('GAP_NO_PUBLIC_FOUND');
  const excluded = by('EXCLUDED_ENFORCEMENT');
  const region = (g: CameraGapEunaocRow['region']) =>
    CAMERA_GAP_EUNAOC.filter((r) => r.region === g).length;
  return {
    catalog, lead, gap, excluded,
    total: catalog + lead + gap + excluded,
    eu: region('EU'), na: region('NA'), oc: region('OC'),
  };
}

export function cameraGapEunaocProblems(): string[] {
  const p: string[] = [];
  const seen = new Set<string>();
  for (const r of CAMERA_GAP_EUNAOC) {
    if (seen.has(r.id)) p.push(`duplicate ${r.id}`);
    seen.add(r.id);
    if (!r.evidence || !r.whatTurnsItOn || !r.licence)
      p.push(`${r.id} missing evidence/turn-on/licence`);
    if (r.cls === 'CATALOG_LINK_OUT_FADED') {
      if (!r.url.startsWith('https://')) p.push(`${r.id} catalog without https url`);
      if (r.state !== 'FADED_INERT' || r.label !== 'LINK_OUT')
        p.push(`${r.id} catalog not faded link-out`);
    }
    if (r.cls === 'EXCLUDED_ENFORCEMENT' && r.state !== 'EXCLUDED')
      p.push(`${r.id} enforcement not excluded`);
    if (r.cls !== 'EXCLUDED_ENFORCEMENT' && r.state !== 'FADED_INERT')
      p.push(`${r.id} not faded inert`);
    if (/^\d+$/.test(r.cameraCount)) p.push(`${r.id} bare invented count`);
  }
  const c = cameraGapEunaocCounts();
  if (c.total !== CAMERA_GAP_EUNAOC.length) p.push('parts do not sum to total');
  if (c.catalog !== 8 || c.lead !== 5 || c.gap !== 4 || c.excluded !== 1 || c.total !== 18)
    p.push(`expected 8+5+4+1=18, got ${c.catalog}+${c.lead}+${c.gap}+${c.excluded}=${c.total}`);
  if (c.eu !== 6 || c.na !== 6 || c.oc !== 6)
    p.push(`expected EU/NA/OC 6/6/6, got ${c.eu}/${c.na}/${c.oc}`);
  return p;
}

export const CAMERA_GAP_EUNAOC_RULES = [
  'Second pass only: worldcams2-eu / worldcams2-sa-na / worldcams2-as-oc spine rows and catalogued streams are not duplicated; whole-Europe/NA/Oceania camera coverage is NOT done.',
  'Faded = inert: no fetch, embed, scrape, paper, alerts, bots or analysis; tap only explains what turns it on.',
  'Licence UNKNOWN = LINK_OUT only; reachable is not licensed; aggregator counts are never evidence.',
  'Enforcement/ANPR/Safe-City/plate/face cameras excluded on purpose; private CCTV never hunted.',
  'Stills are NEAR-LIVE_STILL with dated labels, never live video; UNKNOWN count is never zero.',
] as const;
