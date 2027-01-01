/* REPLAY 2027-01-01 onto c27e294: c27 camera-gap series supersedes counts (gap 129->53); rows historical Dec30, never re-add counts. */
/* Bot23/30 camera gap South America hunt — second pass, 2026-12-30.
 * Repo-first: ALREADY IN, not duplicated here —
 * src/worldcams2-sa-na.ts hunted all 13 SA traffic spine rows
 * Dec 29 (Brazil/Chile/Uruguay CATALOG_OFFICIAL_LINK, Colombia
 * Medellín WIRED_KEYLESS location-only, 9 NO_DATA_GAP), and
 * Brazil DNIT is BLOCKED in src/world-camera-registry.ts.
 * This file adds only what that pass could not: French Guiana
 * (absent from the 13-row SA spine), non-traffic official/
 * operator cameras (volcano, observatory, falls, harbour),
 * leads whose public portal is unpinned, and dated Dec 30
 * rechecks. Everything is DISCOVERED, faded/inert or excluded:
 * fetches nothing, embeds nothing, scrapes nothing, and
 * signs up for nothing. Licence UNKNOWN = link-out only until terms are
 * read; a still/frame sequence is NEAR-LIVE_STILL, never live
 * video; UNKNOWN count is never zero; aggregator counts are
 * not evidence. Enforcement/ANPR/Safe-City cameras are excluded
 * on purpose, never catalogued. Execution DISABLED. */

export const CAMERA_GAP_SA_CAN_EXECUTE = false as const;
export const CAMERA_GAP_SA_DATE = '2026-12-30' as const;

export type CameraGapSaClass =
  | 'CATALOG_LINK_OUT_FADED'   // public page found; terms/licence unread
  | 'LEAD_UNVERIFIED'          // plausible, operator/portal unproven
  | 'GAP_NO_PUBLIC_FOUND'      // searched Dec 30, no public feed found
  | 'EXCLUDED_ENFORCEMENT';    // cameras exist, enforcement only

export interface CameraGapSaRow {
  id: string;
  country: string;
  place: string;
  provider: string;
  cls: CameraGapSaClass;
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

export const CAMERA_GAP_SA: CameraGapSaRow[] = [
  {
    id: 'sa2-ecuador-igepn-volcano-webcams', country: 'Ecuador',
    place: 'Cotopaxi and other monitored Andean volcanoes',
    provider: 'Instituto Geofísico de la Escuela Politécnica Nacional (IG-EPN)',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://apps2.igepn.edu.ec/IG/webcams.html',
    cameraCount: 'UNKNOWN — portal covers multiple volcanoes; exact count not stated; never zero',
    licence: 'UNKNOWN — no explicit open-data licence verified on the portal (third-party catalog recheck 2026-12-25); reachable is not licensed',
    evidence: 'Dec 30 search: official IG-EPN volcano-monitoring webcam portal incl. Cotopaxi (Sincholagua camera cited in Nov 2026 IG-EPN report). Traffic side stays NO_DATA_GAP in worldcams2-sa-na — not duplicated.',
    whatTurnsItOn: ON_LINK_OUT,
  },
  {
    id: 'sa2-colombia-sgc-volcano-cameras', country: 'Colombia',
    place: 'Nevado del Ruiz / Cerro Machín and neighbouring volcanoes',
    provider: 'Servicio Geológico Colombiano — Observatorio Vulcanológico y Sismológico de Manizales (SGC OVSM)',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://amenazas.sgc.gov.co/ovsm/camaras/',
    cameraCount: 'UNKNOWN — gallery of recent frame sequences; exact count not stated',
    licence: 'UNKNOWN — no explicit open-data licence verified on the page (third-party catalog recheck 2026-12-25)',
    evidence: 'Dec 30 search: official SGC OVSM camera gallery shows recent 20-frame sequences (NEAR-LIVE_STILL at best, never live video). Medellín SIMM traffic leg already wired location-only — not duplicated.',
    whatTurnsItOn: ON_LINK_OUT,
  },
  {
    id: 'sa2-chile-eso-observatory-webcams', country: 'Chile',
    place: 'ALMA / APEX (Chajnantor, Atacama), Paranal, La Silla',
    provider: 'European Southern Observatory (ESO) live webcams',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://www.eso.org/public/announcements/ann1097/',
    cameraCount: 'UNKNOWN — ESO announced round-the-clock streams from four Chilean sites (2010, HD/360 upgrades 2016); current count not pinned Dec 30',
    licence: 'UNKNOWN — ESO webcam terms not read in this lane',
    evidence: 'Dec 30 search: ESO pages describe 24/7 ALMACam/APEXCam/Paranal/La Silla streams. UOCT traffic cameras already catalog agreement-restricted — not duplicated.',
    whatTurnsItOn: ON_LINK_OUT,
  },
  {
    id: 'sa2-argentina-iguazu-park-stream', country: 'Argentina',
    place: 'Iguazú Falls — San Martín island / Upper Circuit',
    provider: 'Parque Nacional Iguazú (official park YouTube stream; channel URL UNPINNED, via third-party guide)',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://iguazufalls.travel/iguazu-falls-today/',
    cameraCount: 'UNKNOWN — one named falls camera described; never zero',
    licence: 'UNKNOWN — park stream terms unread; daylight-only, not every day, replay must stay labelled with its date/time, never presented as live',
    evidence: 'Dec 30 search: guide states the Argentine park streams the falls camera in daylight but not daily, replay shown dated when off. Buenos Aires traffic enforcement gap already in worldcams2-sa-na — not duplicated.',
    whatTurnsItOn: 'Pin the official park channel URL first, then: ' + ON_LINK_OUT,
  },
  {
    id: 'sa2-falkland-stanley-visitor-webcam', country: 'Falkland Is.',
    place: 'Stanley — Jetty Visitor Centre / Tourist Information Centre front',
    provider: 'Falkland Islands Tourist Information Centre (falklandislands.com)',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://www.falklandislands.com/plan-your-trip/visitor-information/tourist-information-centre',
    cameraCount: 'UNKNOWN — one visitor-centre webcam described; aggregator claims of 2 Stanley cams are not evidence',
    licence: 'UNKNOWN — no terms read; reachable is not licensed',
    evidence: 'Dec 30 search: official visitor page says a webcam looks out from the centre front for overseas waves. Prior pass found only nature/harbour webcams, no traffic system — this names the operator page it lacked.',
    whatTurnsItOn: ON_LINK_OUT,
  },
  {
    id: 'sa2-guyana-kaieteur-live', country: 'Guyana',
    place: 'Kaieteur Falls — Rainbow Point, Kaieteur National Park',
    provider: 'Vista Points / Kaieteur Live (operator/authority partnership UNVERIFIED)',
    cls: 'CATALOG_LINK_OUT_FADED', state: 'FADED_INERT', label: 'LINK_OUT',
    url: 'https://www.vistapoints.gy/',
    cameraCount: 'UNKNOWN — one named falls stream described; never zero',
    licence: 'UNKNOWN — no terms read; national-park authority endorsement unproven',
    evidence: 'Dec 30 search: vistapoints.gy claims a live Kaieteur Falls stream from Rainbow Point. Guyana SRIS speed enforcement stays excluded in worldcams2-sa-na — not duplicated.',
    whatTurnsItOn: 'Verify operator + park authority permission, then: ' + ON_LINK_OUT,
  },
  {
    id: 'sa2-peru-volcano-webcams-lead', country: 'Peru',
    place: 'Ubinas / Sabancaya (Arequipa–Moquegua)',
    provider: 'INGEMMET Observatorio Vulcanológico (OVI) / Instituto Geofísico del Perú (IGP)',
    cls: 'LEAD_UNVERIFIED', state: 'FADED_INERT', label: 'NEAR-LIVE_STILL',
    url: 'UNKNOWN',
    cameraCount: 'UNKNOWN — webcam images in observatory reports; public count not stated',
    licence: 'UNKNOWN',
    evidence: 'Dec 30 search: Smithsonian GVP reports cite INGEMMET/IGP webcam images of Ubinas/Sabancaya plumes, but no citable public webcam portal URL was pinned in this lane. Sutran/ATU traffic gap already recorded — not duplicated.',
    whatTurnsItOn: 'Pin the official public portal (not report stills), read terms, then link-out faded. ' + ON_GAP,
  },
  {
    id: 'sa2-chile-sernageomin-volcano-lead', country: 'Chile',
    place: 'Nevados de Chillán / Villarrica / Láscar and other monitored volcanoes',
    provider: 'SERNAGEOMIN / OVDAS (Red Nacional de Vigilancia Volcánica)',
    cls: 'LEAD_UNVERIFIED', state: 'FADED_INERT', label: 'NEAR-LIVE_STILL',
    url: 'UNKNOWN',
    cameraCount: 'UNKNOWN — monitoring webcams cited in reports; public count not stated',
    licence: 'UNKNOWN',
    evidence: 'Dec 30 search: GVP reports through Oct 2026 cite SERNAGEOMIN/OVDAS webcam images, but no citable public webcam portal URL was pinned in this lane. Distinct from ESO observatory cams above — do not merge.',
    whatTurnsItOn: 'Pin the official public portal (not report stills), read terms, then link-out faded. ' + ON_GAP,
  },
  {
    id: 'sa2-ecuador-galapagos-tortoisecams-lead', country: 'Ecuador',
    place: 'Santa Cruz Island — Galápagos National Park Tortoise Center (historical)',
    provider: 'Galápagos Conservancy / Galápagos National Park Directorate (current status UNVERIFIED)',
    cls: 'LEAD_UNVERIFIED', state: 'FADED_INERT', label: 'NONE',
    url: 'UNKNOWN',
    cameraCount: 'UNKNOWN — four tortoisecams described in a 2013 annual report; current count/status unproven, never zero',
    licence: 'UNKNOWN',
    evidence: 'Dec 30 search found only the historical tortoisecam description (daily-upload highlights, not live) and no current official Galápagos webcam page. Catalog nothing until a live operator page is pinned.',
    whatTurnsItOn: 'Prove a current operator page + terms; historical highlights are never labelled live. ' + ON_GAP,
  },
  {
    id: 'sa2-french-guiana-gap', country: 'French Guiana',
    place: 'Cayenne / Kourou (Guiana Space Centre)',
    provider: 'UNKNOWN — CNES/ESA/Arianespace launch webcasts are event-only, not a camera feed',
    cls: 'GAP_NO_PUBLIC_FOUND', state: 'FADED_INERT', label: 'NONE',
    url: 'UNKNOWN', cameraCount: 'UNKNOWN — never zero', licence: 'UNKNOWN',
    evidence: 'Dec 30 search: territory absent from the 13-row SA spine in worldcams2-sa-na; only per-launch official webcasts and public viewing sites found, no always-on public traffic/scenic camera portal. Gap is real, not a spine omission to hide.',
    whatTurnsItOn: ON_GAP + ' A launch webcast may be linked per-event only, never catalogued as a standing camera.',
  },
  {
    id: 'sa2-suriname-gap', country: 'Suriname', place: 'Paramaribo',
    provider: 'UNKNOWN', cls: 'GAP_NO_PUBLIC_FOUND',
    state: 'FADED_INERT', label: 'NONE', url: 'UNKNOWN',
    cameraCount: 'UNKNOWN — aggregator claims conflict (0 indexed vs 1 listed); aggregator counts are not evidence',
    licence: 'UNKNOWN',
    evidence: 'Dec 30 recheck agrees with worldcams2-sa-na: no official traffic/scenic portal found; only aggregator-indexed claims with operator unproven.',
    whatTurnsItOn: ON_GAP,
  },
  {
    id: 'sa2-bolivia-gap', country: 'Bolivia', place: 'La Paz / Salar de Uyuni',
    provider: 'UNKNOWN', cls: 'GAP_NO_PUBLIC_FOUND',
    state: 'FADED_INERT', label: 'NONE', url: 'UNKNOWN',
    cameraCount: 'UNKNOWN — aggregator claims conflict (0 indexed vs 6 listed); aggregator counts are not evidence',
    licence: 'UNKNOWN',
    evidence: 'Dec 30 search: no official public webcam portal for La Paz or Uyuni; consistent with worldcams2-sa-na (ABC road-status portal has no cameras; La Paz network is security videovigilancia, excluded).',
    whatTurnsItOn: ON_GAP,
  },
  {
    id: 'sa2-venezuela-gap', country: 'Venezuela',
    place: 'Angel Falls / Canaima; Caracas autopistas',
    provider: 'UNKNOWN', cls: 'GAP_NO_PUBLIC_FOUND',
    state: 'FADED_INERT', label: 'NONE', url: 'UNKNOWN',
    cameraCount: 'UNKNOWN — never zero', licence: 'UNKNOWN',
    evidence: 'Dec 30 search found no live Angel Falls webcam and no official public camera portal; consistent with worldcams2-sa-na (INTT Caminante camera/LPR network is enforcement-framed, excluded).',
    whatTurnsItOn: ON_GAP,
  },
  {
    id: 'sa2-paraguay-itaipu-gap', country: 'Paraguay',
    place: 'Itaipú Dam (Hernandarias / Foz do Iguaçu) / Asunción',
    provider: 'Itaipú Binacional tourism (tours only, no webcam found)',
    cls: 'GAP_NO_PUBLIC_FOUND', state: 'FADED_INERT', label: 'NONE',
    url: 'UNKNOWN', cameraCount: 'UNKNOWN — never zero', licence: 'UNKNOWN',
    evidence: 'Dec 30 search: official Itaipú tourism pages describe bus/technical tours and photo views, no public dam webcam; Asunción ATMS/911 plate-face network already excluded in worldcams2-sa-na — not duplicated.',
    whatTurnsItOn: ON_GAP,
  },
  {
    id: 'sa2-uruguay-canelones-beach-excluded', country: 'Uruguay',
    place: 'Canelones beach entrances (Ciudad de la Costa / Salinas / Atlántida / Parque del Plata / Las Toscas / La Floresta)',
    provider: 'Canelones departmental government + Interior/Defence ministries',
    cls: 'EXCLUDED_ENFORCEMENT', state: 'EXCLUDED', label: 'NONE',
    url: 'https://eigenradar.com/en/ai/briefs/2026-12-20/canelones-beach-camera-start/',
    cameraCount: 'UNKNOWN — press reports 14 cameras at nine entrances from 2026-12-19, plan 34 at 25; operator count unpinned',
    licence: 'n/a — excluded',
    evidence: 'Dec 30 search: AI-capable surveillance cameras at beach entrances, joint police/naval-coast-guard operation, vehicle-theft prevention — surveillance, no public feed. Montevideo traffic-monitoring catalog already in worldcams2-sa-na — not duplicated.',
    whatTurnsItOn: ON_EXCLUDED,
  },
];

export function cameraGapSaCounts() {
  const by = (c: CameraGapSaClass) =>
    CAMERA_GAP_SA.filter((r) => r.cls === c).length;
  const catalog = by('CATALOG_LINK_OUT_FADED');
  const lead = by('LEAD_UNVERIFIED');
  const gap = by('GAP_NO_PUBLIC_FOUND');
  const excluded = by('EXCLUDED_ENFORCEMENT');
  return { catalog, lead, gap, excluded, total: catalog + lead + gap + excluded };
}

export function cameraGapSaProblems(): string[] {
  const p: string[] = [];
  const seen = new Set<string>();
  for (const r of CAMERA_GAP_SA) {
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
  const c = cameraGapSaCounts();
  if (c.total !== CAMERA_GAP_SA.length) p.push('parts do not sum to total');
  if (c.catalog !== 6 || c.lead !== 3 || c.gap !== 5 || c.excluded !== 1 || c.total !== 15)
    p.push(`expected 6+3+5+1=15, got ${c.catalog}+${c.lead}+${c.gap}+${c.excluded}=${c.total}`);
  return p;
}

export const CAMERA_GAP_SA_RULES = [
  'Second pass only: worldcams2-sa-na traffic rows (13 SA) and the Brazil DNIT blocked row are not duplicated; whole-South-America camera coverage is NOT done.',
  'Faded = inert: no fetch, embed, scrape, paper, alerts, bots or analysis; tap only explains what turns it on.',
  'Licence UNKNOWN = LINK_OUT only; reachable is not licensed; aggregator counts are never evidence.',
  'Enforcement/ANPR/Safe-City/plate/face cameras excluded on purpose; private CCTV never hunted.',
  'Stills/frame sequences/replays are NEAR-LIVE_STILL or dated replay, never live video; event webcasts are not standing cameras; UNKNOWN count is never zero.',
] as const;
