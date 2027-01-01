/* REPLAY 2027-01-01 onto c27e294: c27 camera-gap series supersedes counts (gap 129->53); rows historical Dec30, never re-add counts. */
/* Bot25/30 camera gap Asia hunt — second pass, 2026-12-30.
 * Repo-first: ALREADY IN, not duplicated here —
 * src/worldcams2-as-oc.ts re-hunted all 47 AS spine rows
 * Dec 29 (wired Hong Kong/Singapore/Taiwan, catalog
 * Indonesia/Israel/Japan/Malaysia/Thailand/Vietnam, faded
 * South Korea, rest NO_DATA_GAP), Cyprus sits in the EU
 * spine in src/research2928-worldcams.ts, and Mount Fuji /
 * Bangkok / Taiwan streams are already in
 * src/worlds/WorldGlobe-streams-data.ts.
 * This file adds only what that pass could not: places absent
 * from the AS spine (Macau, Maldives, Bahrain), non-traffic
 * public cameras (volcano/beach), and dated Dec 30 rechecks.
 * Everything is DISCOVERED, faded/inert or excluded: fetches
 * nothing, embeds nothing, scrapes nothing, signs up for nothing.
 * Licence UNKNOWN = link-out only until terms are
 * read; a still is NEAR-LIVE_STILL, never live video; UNKNOWN
 * count is never zero. Enforcement/ANPR/Safe-City/plate/face
 * cameras are excluded on purpose, never catalogued — an
 * exposed enforcement system is NOT a public feed and is
 * never touched. Execution DISABLED. */

export const CAMERA_GAP_ASIA_CAN_EXECUTE = false as const;
export const CAMERA_GAP_ASIA_DATE = '2026-12-30' as const;

export type CameraGapAsiaClass =
  | 'CATALOG_LINK_OUT_FADED'   // public page found; terms/licence unread
  | 'LEAD_UNVERIFIED'          // plausible, operator/status unproven
  | 'GAP_NO_PUBLIC_FOUND'      // searched Dec 30, no public feed found
  | 'EXCLUDED_ENFORCEMENT';    // cameras exist, enforcement only

export interface CameraGapAsiaRow {
  id: string;
  country: string;
  place: string;
  provider: string;
  cls: CameraGapAsiaClass;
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
  'Never turns on. Enforcement/ANPR/plate/face systems are excluded even if a portal appears or a system is exposed; only a separate public monitoring feed from the road authority could be re-hunted.';

export const CAMERA_GAP_ASIA: CameraGapAsiaRow[] = [
  {
    id: 'as2-macau-dsat-traffic', country: 'Macau',
    place: 'Macau Peninsula / Taipa / bridges (Sai Van, Amizade)',
    provider: 'Transport Bureau (DSAT) realtime traffic images',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://www.dsat.gov.mo/realtime_core4.aspx?lang=en&cam_id=107',
    cameraCount: 'UNKNOWN — aggregators claim 36–111 DSAT cams and disagree; aggregator counts are not evidence',
    licence: 'UNKNOWN — official pages reachable, no reuse/embed terms read; reachable is not licensed',
    evidence: 'Dec 30 search: DSAT official pages offer real-time images or live broadcast per location, images refreshed every 5 seconds (NEAR-LIVE_STILL at best for stills). Macau absent from the 47-row AS spine — not duplicated.',
    whatTurnsItOn: ON_LINK_OUT,
  },
  {
    id: 'as2-maldives-skyline-beach', country: 'Maldives',
    place: 'Meeru Island, North Malé Atoll (other resort islands listed)',
    provider: 'SkylineWebcams resort beach cams (operator UNVERIFIED)',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://www.skylinewebcams.com/en/webcam/maldives/north-male-atoll/meerufenfushi/meeru-island-beach.html',
    cameraCount: 'UNKNOWN — aggregators claim 14–16 stills; aggregator counts are not evidence',
    licence: 'UNKNOWN — SkylineWebcams terms not read in this lane',
    evidence: 'Dec 30 search: named resort beach webcam pages exist; no Maldives road/tourism-board camera portal found. Maldives absent from the AS spine.',
    whatTurnsItOn: ON_LINK_OUT,
  },
  {
    id: 'as2-philippines-phivolcs-volcan', country: 'Philippines',
    place: 'Kanlaon observation stations (Pandanon, Canlaon City, Mansalanao); other volcanoes on same system',
    provider: 'DOST-PHIVOLCS VOLCAN volcano instruments',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://wovodat.phivolcs.dost.gov.ph/monitor/instruments?volcano=kvo',
    cameraCount: 'UNKNOWN — representative sites per volcano, total not stated',
    licence: 'UNKNOWN — official public-information page, no reuse terms read; not a safety source, PHIVOLCS bulletins govern',
    evidence: 'Dec 30 search: VOLCAN page gives the public IP-camera snapshots sampled every minute (NEAR-LIVE_STILL, never live video) with its own disclaimer. Distinct from the MMDA traffic gap in worldcams2-as-oc — do not merge.',
    whatTurnsItOn: ON_LINK_OUT,
  },
  {
    id: 'as2-sri-lanka-weligama-beach', country: 'Sri Lanka',
    place: 'Plantations Beach, Midigama/Weligama, Southern Province',
    provider: 'SkylineWebcams via Vision-Environnement (operator UNVERIFIED)',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://www.vision-environnement.com/en/webcam/sri-lanka/southern/22474-skyline-sri-lanka-midigama-plantations-beach/',
    cameraCount: 'UNKNOWN — named beach cams only; one aggregator indexes none, another lists several',
    licence: 'UNKNOWN — no terms read; reachable is not licensed',
    evidence: 'Dec 30 search: named south-coast beach webcam page with dated update; no Sri Lanka tourism/road camera portal found. Distinct from the RDA expressway gap in worldcams2-as-oc.',
    whatTurnsItOn: ON_LINK_OUT,
  },
  {
    id: 'as2-nepal-evk2-pyramid-lead', country: 'Nepal',
    place: 'Pyramid Laboratory Observatory, Khumbu (5,050 m); Kala Patthar Everest cam',
    provider: 'EvK2CNR Pyramid Web Cam (current status UNVERIFIED)',
    cls: 'LEAD_UNVERIFIED', state: 'FADED_INERT', label: 'NEAR-LIVE_STILL',
    url: 'https://www.evk2cnr.org/en/webcam?webcam=PWC',
    cameraCount: 'UNKNOWN',
    licence: 'UNKNOWN — research operator, terms unread',
    evidence: 'Dec 30 search conflicts: EvK2CNR page describes a Pyramid cam installed 2024, while reporting says the lab closed in 2015 and the Kala Patthar Everest webcam is broken/down; a private afarTV Everest stream is a different operator. Catalog nothing until current operator status is proven.',
    whatTurnsItOn: 'Prove the cam is currently publishing and read terms; otherwise stays a lead. ' + ON_LINK_OUT,
  },
  {
    id: 'as2-indonesia-merapi-lead', country: 'Indonesia',
    place: 'Mount Merapi, Central Java/Yogyakarta (Jurangjero, Babadan posts)',
    provider: 'Badan Geologi / BPPTKG monitoring cams (public stream page UNVERIFIED)',
    cls: 'LEAD_UNVERIFIED', state: 'FADED_INERT', label: 'NONE',
    url: 'UNKNOWN',
    cameraCount: 'UNKNOWN — multi-post monitoring, public count not stated',
    licence: 'UNKNOWN — official reports via MAGMA Indonesia; stream reuse terms unread',
    evidence: 'Dec 30 search: Badan Geologi Jurangjero camera frames published in Dec 30 flow reports and aggregators claim an official livestream, but no citable official public stream page was verified in this lane. Distinct from the BPJT toll-CCTV catalog row — do not merge.',
    whatTurnsItOn: 'Find the official Badan Geologi/MAGMA public page and read terms; aggregator embeds are not evidence. ' + ON_LINK_OUT,
  },
  {
    id: 'as2-cyprus-nap-cctv-locations-lead', country: 'Cyprus',
    place: 'Road network (locations dataset only)',
    provider: 'Traffic4Cyprus National Access Point — CCTV Cameras dataset',
    cls: 'LEAD_UNVERIFIED', state: 'FADED_INERT', label: 'NONE',
    url: 'https://traffic4cyprus.org.cy',
    cameraCount: 'UNKNOWN — locations XML listed, count/images not verified',
    licence: 'UNKNOWN for cameras — CC BY 4.0 reported for road events in research2928, camera dataset terms unverified',
    evidence: 'Dec 30 search: NAP lists CCTV Cameras and Traffic Enforcement Cameras location datasets (XML) beside events/detectors; no public camera images verified. Cyprus is counted in the EU spine, not AS — this lead does not move it.',
    whatTurnsItOn: 'Verify the dataset is locations-only vs images and read its licence; locations of enforcement cams are never catalogued as feeds. ' + ON_GAP,
  },
  {
    id: 'as2-brunei-gap', country: 'Brunei', place: 'Bandar Seri Begawan',
    provider: 'UNKNOWN', cls: 'GAP_NO_PUBLIC_FOUND',
    state: 'FADED_INERT', label: 'NONE', url: 'UNKNOWN',
    cameraCount: 'UNKNOWN — never zero', licence: 'UNKNOWN',
    evidence: 'Dec 30 search found no public webcam/traffic portal for Brunei (travel guides and aggregator shells only); consistent with worldcams2-as-oc Brunei gap.',
    whatTurnsItOn: ON_GAP,
  },
  {
    id: 'as2-bhutan-gap', country: 'Bhutan', place: 'Thimphu',
    provider: 'UNKNOWN', cls: 'GAP_NO_PUBLIC_FOUND',
    state: 'FADED_INERT', label: 'NONE', url: 'UNKNOWN',
    cameraCount: 'UNKNOWN — never zero', licence: 'UNKNOWN',
    evidence: 'Dec 30 search found no operator public camera for Bhutan (guides/aggregator country pages with no named cam); consistent with worldcams2-as-oc (police ANPR Safe City, excluded).',
    whatTurnsItOn: ON_GAP,
  },
  {
    id: 'as2-mongolia-gap', country: 'Mongolia', place: 'Ulaanbaatar',
    provider: 'UNKNOWN (city traffic-data portal is not cameras)',
    cls: 'GAP_NO_PUBLIC_FOUND', state: 'FADED_INERT', label: 'NONE',
    url: 'UNKNOWN', cameraCount: 'UNKNOWN — never zero', licence: 'UNKNOWN',
    evidence: 'Dec 30 search: real-time traffic information portal reported for Ulaanbaatar, but no public camera feed/operator verified; consistent with worldcams2-as-oc (AI violation cameras, officials only).',
    whatTurnsItOn: ON_GAP,
  },
  {
    id: 'as2-laos-scenic-gap', country: 'Laos', place: 'UNKNOWN location',
    provider: 'UNKNOWN (aggregator-indexed still only)',
    cls: 'GAP_NO_PUBLIC_FOUND', state: 'FADED_INERT', label: 'NONE',
    url: 'UNKNOWN',
    cameraCount: 'UNKNOWN — aggregator claim of 1 still is not evidence',
    licence: 'UNKNOWN',
    evidence: 'Dec 30 search: one aggregator-indexed weather/scenic still, operator unproven, no official portal. Enforcement side is the separate excluded row below.',
    whatTurnsItOn: ON_GAP,
  },
  {
    id: 'as2-turkmenistan-gap', country: 'Turkmenistan', place: 'Ashgabat',
    provider: 'UNKNOWN', cls: 'GAP_NO_PUBLIC_FOUND',
    state: 'FADED_INERT', label: 'NONE', url: 'UNKNOWN',
    cameraCount: 'UNKNOWN — never zero; aggregator claims conflict (0 vs 2) and are not evidence',
    licence: 'UNKNOWN',
    evidence: 'Dec 30 search: no public camera indexed by one aggregator, two claimed by another with no operator; no official portal. Consistent with worldcams2-as-oc Turkmenistan gap.',
    whatTurnsItOn: ON_GAP,
  },
  {
    id: 'as2-bahrain-smart-cameras-excluded', country: 'Bahrain',
    place: 'Nationwide roads',
    provider: 'Ministry of Interior, General Directorate of Traffic',
    cls: 'EXCLUDED_ENFORCEMENT', state: 'EXCLUDED', label: 'NONE',
    url: 'UNKNOWN', cameraCount: 'UNKNOWN', licence: 'n/a — excluded',
    evidence: 'Dec 30 search: smart/AI traffic cameras auto-detect violations (first phase live Feb 1, 2026 per GDT reporting), eTraffic/MyGov shows camera locations and fines — no public monitoring feed. Bahrain absent from the AS spine.',
    whatTurnsItOn: ON_EXCLUDED,
  },
  {
    id: 'as2-cyprus-photo-enforcement-excluded', country: 'Cyprus',
    place: 'Nicosia / Limassol / Larnaca / Paphos junctions and intercity roads',
    provider: 'Cyprus Police Traffic Department photo-enforcement system',
    cls: 'EXCLUDED_ENFORCEMENT', state: 'EXCLUDED', label: 'NONE',
    url: 'UNKNOWN', cameraCount: 'UNKNOWN', licence: 'n/a — excluded',
    evidence: 'Dec 30 search: fixed/mobile photo-enforcement cameras for speed/red-light/stop-line (plus seat-belt/phone detection reported), violation photos behind mailed login — no public feed. Separate from the NAP locations lead above.',
    whatTurnsItOn: ON_EXCLUDED,
  },
  {
    id: 'as2-uzbekistan-plate-excluded', country: 'Uzbekistan',
    place: 'Tashkent / Jizzakh / Qarshi / Namangan and transit routes',
    provider: 'Ministry of Internal Affairs plate-surveillance system',
    cls: 'EXCLUDED_ENFORCEMENT', state: 'EXCLUDED', label: 'NONE',
    url: 'UNKNOWN', cameraCount: 'UNKNOWN', licence: 'n/a — excluded',
    evidence: 'Dec 30 recheck agrees with worldcams2-as-oc: nationwide plate/occupant surveillance, private entrepreneur enforcement cams added Nov 2026. The reported exposed system is NOT a public feed — never touch, never derive URLs from it.',
    whatTurnsItOn: ON_EXCLUDED,
  },
  {
    id: 'as2-laos-epolice-excluded', country: 'Laos',
    place: 'Vientiane Capital (64 signal locations, BRT corridor)',
    provider: 'Traffic Police Department E-police project',
    cls: 'EXCLUDED_ENFORCEMENT', state: 'EXCLUDED', label: 'NONE',
    url: 'UNKNOWN', cameraCount: 'UNKNOWN', licence: 'n/a — excluded',
    evidence: 'Dec 30 search: Nov 2026 progress report on installing E-police CCTV/speed cameras wired to the traffic-police control centre with fine enforcement — no public feed. Consistent with worldcams2-as-oc Laos row.',
    whatTurnsItOn: ON_EXCLUDED,
  },
];

export function cameraGapAsiaCounts() {
  const by = (c: CameraGapAsiaClass) =>
    CAMERA_GAP_ASIA.filter((r) => r.cls === c).length;
  const catalog = by('CATALOG_LINK_OUT_FADED');
  const lead = by('LEAD_UNVERIFIED');
  const gap = by('GAP_NO_PUBLIC_FOUND');
  const excluded = by('EXCLUDED_ENFORCEMENT');
  return { catalog, lead, gap, excluded, total: catalog + lead + gap + excluded };
}

export function cameraGapAsiaProblems(): string[] {
  const p: string[] = [];
  const seen = new Set<string>();
  for (const r of CAMERA_GAP_ASIA) {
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
  const c = cameraGapAsiaCounts();
  if (c.total !== CAMERA_GAP_ASIA.length) p.push('parts do not sum to total');
  if (c.catalog !== 4 || c.lead !== 3 || c.gap !== 5 || c.excluded !== 4 || c.total !== 16)
    p.push(`expected 4+3+5+4=16, got ${c.catalog}+${c.lead}+${c.gap}+${c.excluded}=${c.total}`);
  return p;
}

export const CAMERA_GAP_ASIA_RULES = [
  'Second pass only: worldcams2-as-oc 47 AS rows and catalogued Fuji/Bangkok/Taiwan streams are not duplicated; whole-Asia camera coverage is NOT done.',
  'Faded = inert: no fetch, embed, scrape, paper, alerts, bots or analysis; tap only explains what turns it on.',
  'Licence UNKNOWN = LINK_OUT only; reachable is not licensed; aggregator counts are never evidence.',
  'Enforcement/ANPR/Safe-City/plate/face cameras excluded on purpose; an exposed enforcement system is never touched; private CCTV never hunted.',
  'Stills are NEAR-LIVE_STILL with dated labels, never live video; volcano cams are not a safety source; UNKNOWN count is never zero.',
] as const;
