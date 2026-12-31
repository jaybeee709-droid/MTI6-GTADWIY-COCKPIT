/* Worldcams2 Lane C — Asia + Oceania (owner Dec 29 16:05 EST).
 * Every AS (47 = 45 spine + Hong Kong/Singapore supplemental)
 * and OC (7) row from research2928-worldcams re-hunted Dec 29:
 * 42 prior NO_DATA_GAP (AS) + 5 (OC), faded South Korea +
 * Australia, catalog Japan, wired Taiwan/Hong Kong/Singapore/
 * New Zealand rechecked for keyless wiring.
 * Result: NO new keyless leg qualifies. Catalog portals exist
 * (ID/IL/JP/MY/TH/VN) but image licence/API terms are
 * UNVERIFIED — reachable is not licensed, link-out only, never
 * scrape. Faded rows still need a free key/account (owner-tap
 * queue); the QLDTraffic shared public apikey printed in its
 * spec is still a key and is NOT embedded. Stills are
 * NEAR-LIVE_STILL, never live video; HLS only where the
 * official record supplies it (South Korea, keyed). No
 * enforcement/ANPR/face/plate cameras, no signup/key here.
 * Integrator: apply cls/provider/url/licence/note overrides to
 * research2928-worldcams.ts; no shared file edited by Lane C. */
import type { WorldCamClass, WorldCamLabel, WorldCamRegion }
  from './research2928-worldcams';

export interface WorldCams2AsOcRow {
  country: string; region: WorldCamRegion; cls: WorldCamClass;
  provider: string; url: string; licence: string;
  label: WorldCamLabel; evidence: string; action: string | null;
}
/* [country, region, W/C/K/G, provider, url, licence, S/H/L/N,
 *  searched evidence Dec 29 2026, existing action?] */
type R = [string, 'AS' | 'OC', string, string, string, string, string, string, string?];
const ROWS: R[] = [
  ['Afghanistan', 'AS', 'G', 'UNKNOWN', 'UNKNOWN', 'UNVERIFIED — no public source found', 'N', 'Searched official highway/DOT cameras: no public traffic-camera portal/feed verified.'],
  ['Armenia', 'AS', 'G', 'Road Police / enforcement cameras', 'UNKNOWN', 'Enforcement system, no public catalog', 'N', 'Searched: fixed speed cameras on main roads/Yerevan reported; no public monitoring feed verified.'],
  ['Azerbaijan', 'AS', 'G', 'Baku ITMC / AAYDA', 'UNKNOWN', 'UNVERIFIED — internal centre', 'N', 'Searched: Baku Intelligent Transport Management Centre CCTV internal (UNESCAP/president.az); AAYDA site has no public camera feed verified.'],
  ['Bangladesh', 'AS', 'G', 'RHD Traffic Management Centre', 'UNKNOWN', 'Enforcement/ANPR sharing, no public catalog', 'N', 'Searched: Nov 2026 RHD–Highway Police MoU shares CCTV/ANPR/speed data by secure API between agencies only; no public feed.'],
  ['Bhutan', 'AS', 'G', 'Royal Bhutan Police ANPR', 'UNKNOWN', 'Enforcement ANPR, excluded', 'N', 'Searched: RBP/DHI AI ANPR Safe City system (rbp.gov.bt Apr 2025); no public traffic-camera portal.'],
  ['Brunei', 'AS', 'G', 'UNKNOWN', 'UNKNOWN', 'UNVERIFIED — no public source found', 'N', 'Searched Land Transport Dept cameras: no official public highway camera portal/feed verified.'],
  ['Cambodia', 'AS', 'G', 'MPWT / Ministry of Interior', 'UNKNOWN', 'Enforcement/surveillance, excluded', 'N', 'Searched: MPWT plate-detection cameras + Phnom Penh smart-police face/plate network (akp.gov.kh Jun 2026); no public feed, face/plate excluded.'],
  ['China', 'AS', 'G', 'Provincial expressway operators / traffic police', 'UNKNOWN', 'UNVERIFIED — no open licence/API', 'N', 'Searched: no national/provincial portal with stable IDs + open licence verified; patchwork provincial frames, attribution/terms unclear.'],
  ['Georgia', 'AS', 'G', 'Roads Department / Interior Ministry', 'UNKNOWN', 'Enforcement system, no public catalog', 'N', 'Searched (country, not US state): speed/average-speed enforcement cameras; fines via police site; no public monitoring feed verified.'],
  ['Hong Kong', 'AS', 'W', 'Transport Department via DATA.GOV.HK', 'https://data.gov.hk/en-data/dataset/hk-td-tis_2-traffic-snapshot-images', 'DATA.GOV.HK terms, reuse with credit', 'S', 'Rechecked Dec 29: keyless snapshot catalogue confirmed; existing cameras.hongkong, not duplicated.', 'cameras.hongkong'],
  ['India', 'AS', 'G', 'NHAI ATMS/VIDES', 'UNKNOWN', 'Enforcement/ANPR system, excluded', 'N', 'Searched: ATMS/VIDES/ANPR rollout to 2029, Rajmargyatra alerts; no public camera catalog — enforcement excluded on purpose.'],
  ['Indonesia', 'AS', 'C', 'BPJT / Bina Marga / Jasa Marga Travoy', 'https://bpjt.pu.go.id/cctv/cctv_inframe', 'UNVERIFIED — no open licence/API terms read', 'L', 'Official toll CCTV pages (BPJT, binamarga.pu.go.id/cctv-ai, RTTMC) + Travoy app confirmed Dec 29; stream terms not read — link-out only, never scrape.'],
  ['Iran', 'AS', 'G', 'RMTO 141 road information', 'UNKNOWN', 'UNVERIFIED — camera endpoint empty reported', 'N', 'Searched: 141.ir publishes bulletins/closures/congestion maps; public camera endpoint reported returning nothing, counters login-gated. Camera GAP.'],
  ['Iraq', 'AS', 'G', 'General Traffic Directorate (Baghdad smart system)', 'UNKNOWN', 'Enforcement system, excluded', 'N', 'Searched: Baghdad smart radars/thermal cameras for violations; no public monitoring feed verified.'],
  ['Israel', 'AS', 'C', 'Netivei Israel', 'https://www.iroads.co.il', 'UNVERIFIED — public viewing reported 2021, terms not read', 'L', 'Netivei ESG report: ~280 intercity cameras broadcast open to public on iroads.co.il; current portal/terms re-verify owed — link-out only.'],
  ['Japan', 'AS', 'C', 'JARTIC / NEXCO / MLIT Road Information', 'https://www.jartic.or.jp/', 'No unified official camera API/licence verified', 'L', 'Rechecked Dec 29: JARTIC congestion map not pictures; NEXCO/MLIT stills fragmented/session-gated, site terms restrict direct image linking — link-out only.'],
  ['Jordan', 'AS', 'G', 'UNKNOWN', 'UNKNOWN', 'UNVERIFIED — no public source found', 'N', 'Searched official traffic cameras: no public highway camera portal/feed verified.'],
  ['Kazakhstan', 'AS', 'G', 'QazAvtoJol / KazAvtoZhol', 'UNKNOWN', 'Enforcement average-speed, excluded', 'N', 'Searched: situation-centre restriction map + 1403 line; cameras are average-speed enforcement (Dec 2026 expansion); no public camera feed.'],
  ['Kuwait', 'AS', 'G', 'Ministry of Interior General Traffic Dept', 'UNKNOWN', 'Enforcement AI cameras, excluded', 'N', 'Searched: 1,109 junction/fixed/AI/point-to-point enforcement cameras reported Mar 2025; images to control room only.'],
  ['Kyrgyzstan', 'AS', 'G', 'Safe City / Safe Country (Interior Ministry)', 'UNKNOWN', 'Enforcement/surveillance, excluded', 'N', 'Searched: Safe City/Country violation cameras expanding Dec 2026; no public monitoring feed.'],
  ['Laos', 'AS', 'G', 'Traffic Police E-police project', 'UNKNOWN', 'Enforcement E-police, excluded', 'N', 'Searched: Vientiane E-police/speed/parking cameras + e-fines (Nov 2026); no public feed.'],
  ['Lebanon', 'AS', 'G', 'Internal Security Forces', 'UNKNOWN', 'Enforcement red-light/speed, excluded', 'N', 'Searched: fixed red-light/speed cameras + ISF radar enforcement; no public highway camera portal verified.'],
  ['Malaysia', 'AS', 'C', 'LLM (Malaysian Highway Authority) / PLUS', 'https://www.plus.com.my/', 'UNVERIFIED — no open camera feed/licence', 'L', 'Dec 2026 LLM statements: live highway camera feeds on llm.gov.my + Tuju/PLUS apps; no open feed other sites may show — link-out only.'],
  ['Mongolia', 'AS', 'G', 'Ulaanbaatar Traffic Control Center', 'UNKNOWN', 'Enforcement AI cameras, excluded', 'N', 'Searched: AI smart cameras detect violations in Ulaanbaatar (2026); footage reviewed by officials, no public feed.'],
  ['Myanmar', 'AS', 'G', 'Safe City (Naypyidaw/Mandalay)', 'UNKNOWN', 'Surveillance face/plate, excluded', 'N', 'Searched: Safe City face/plate recognition cameras (HRW); no public traffic portal, excluded on purpose.'],
  ['Nepal', 'AS', 'G', 'Kathmandu Valley Traffic Police', 'UNKNOWN', 'Enforcement ANPR, excluded', 'N', 'Searched: ANPR/face-recognition camera plans in Kathmandu Valley; no public highway camera feed.'],
  ['North Korea', 'AS', 'G', 'UNKNOWN', 'UNKNOWN', 'UNVERIFIED — no public source', 'N', 'Searched: Pyongyang red-light camera network observed by satellite (38 North 2021); no public feed exists to wire.'],
  ['Oman', 'AS', 'G', 'Royal Oman Police', 'UNKNOWN', 'Enforcement AI/ANPR, excluded', 'N', 'Searched: ROP AI-4D radar violation cameras since 2023, fines to control centres; no public monitoring feed.'],
  ['Pakistan', 'AS', 'G', 'NHMP / Punjab Safe Cities', 'UNKNOWN', 'Enforcement e-challan, excluded', 'N', 'Searched: NHMP travel advisory (closures/fog, no cameras) Dec 2026; Safe City cameras are e-challan enforcement; no public feed.'],
  ['Palestine', 'AS', 'G', 'UNKNOWN', 'UNKNOWN', 'UNVERIFIED — no public source found', 'N', 'Searched official traffic cameras: no public highway camera portal/feed verified.'],
  ['Philippines', 'AS', 'G', 'MMDA', 'UNKNOWN', 'Enforcement NCAP, excluded', 'N', 'Searched: MMDA command centre CCTV + NCAP plate enforcement; no verified current public camera feed/licence.'],
  ['Qatar', 'AS', 'G', 'Ashghal Roads Management Center / MOI Traffic', 'UNKNOWN', 'Internal monitoring/enforcement, no public catalog', 'N', 'Searched: Ashghal RMC surveillance + MOI radar/camera supervision internal; no public camera feed verified.'],
  ['Saudi Arabia', 'AS', 'G', 'Roads General Authority Smart Control Center', 'UNKNOWN', 'Internal monitoring, no public catalog', 'N', 'Searched: RGA 130 AI cameras monitor network internally (SPA Aug 2026); no public feed verified.'],
  ['Singapore', 'AS', 'W', 'LTA via data.gov.sg', 'https://data.gov.sg/datasets/d_6cdb6b405b25aaaacbaf7689bcc6fae0/view', 'Singapore Open Data Licence (free personal/commercial)', 'S', 'Rechecked Dec 29: keyless Traffic Images API confirmed (key only raises limits); existing cameras.singapore, not duplicated.', 'cameras.singapore'],
  ['South Korea', 'AS', 'K', 'MOLIT / ITS open API', 'https://www.data.go.kr/data/15040466/openapi.do', 'Public Nuri Type 1 (attribution)', 'H', 'Rechecked Dec 29: ITS NCCTVInfo still needs free service key (its.go.kr/opendata registration) — owner-tap queue, faded inert; HLS only from official record after key.'],
  ['Sri Lanka', 'AS', 'G', 'Road Development Authority', 'UNKNOWN', 'UNVERIFIED — no public camera feed', 'N', 'Searched: expressway HTMS vehicle-detection cameras internal; road-lk.org is user road reports, not cameras.'],
  ['Syria', 'AS', 'G', 'UNKNOWN', 'UNKNOWN', 'UNVERIFIED — no public source found', 'N', 'Searched: signal-camera enforcement reported in Aleppo; no official public highway camera portal verified.'],
  ['Taiwan', 'AS', 'W', 'MOTC Freeway Bureau', 'https://data.gov.tw/', 'Open Government Data License Taiwan v1.0', 'L', 'Rechecked Dec 29: keyless MOTC CCTV table confirmed; existing cameras.taiwan metadata + MJPEG link-out, stream never embedded as still.', 'cameras.taiwan'],
  ['Tajikistan', 'AS', 'G', 'Safe City Dushanbe', 'UNKNOWN', 'Surveillance system, excluded', 'N', 'Searched: Dushanbe safe-city cameras monitor traffic/public spaces internally; no public feed.'],
  ['Thailand', 'AS', 'C', 'Department of Highways / EXAT', 'https://www.doh.go.th', 'UNVERIFIED — terms not read', 'L', 'DOH public CCTV/traffic pages + EXAT expressway CCTV surface confirmed; no stable documented realtime API/licence verified — link-out only, never scrape streams.'],
  ['Timor-Leste', 'AS', 'G', 'DNTT / PNTL', 'UNKNOWN', 'Enforcement ANPR/ATCS, excluded', 'N', 'Searched: Dili ATCS plate-recognition traffic control launched Oct 2025 (timor-leste.gov.tl); violation monitoring only, no public feed.'],
  ['Turkey', 'AS', 'G', 'KGM (General Directorate of Highways)', 'UNKNOWN', 'UNVERIFIED — cameras internal', 'N', 'Searched: KGM road-status/bulletin site + fixed cameras monitor conditions internally (Dec 2026); EGM average-speed enforcement; no public camera portal verified.'],
  ['Turkmenistan', 'AS', 'G', 'UNKNOWN', 'UNKNOWN', 'UNVERIFIED — no public source found', 'N', 'Searched Safe City/traffic cameras: no official public highway camera portal/feed verified.'],
  ['United Arab Emirates', 'AS', 'G', 'Dubai RTA / Abu Dhabi ITC', 'UNKNOWN', 'Internal control-centre monitoring', 'N', 'Searched: RTA Unified Control Centre 10,000+ cameras internal (Dec 2026); no public open camera feed/licence verified.'],
  ['Uzbekistan', 'AS', 'G', 'Interior Ministry Traffic Safety Service', 'UNKNOWN', 'Enforcement plate surveillance, excluded', 'N', 'Searched: official radar/camera location lists (gov.uz/yhxx.uz) are enforcement inventories; exposed plate system is NOT a public feed — never touch.'],
  ['Vietnam', 'AS', 'C', 'Ho Chi Minh City Urban Traffic Management Centre', 'https://giaothong.hochiminhcity.gov.vn', 'UNVERIFIED — terms not read, may geo-restrict', 'L', 'HCMC official portal publishes camera map + refreshing stills; enforcement cameras unpublished; licence/API unverified — link-out only.'],
  ['Yemen', 'AS', 'G', 'UNKNOWN', 'UNKNOWN', 'UNVERIFIED — no public source found', 'N', 'Searched official traffic cameras: no public highway camera portal/feed verified.'],
  ['Australia', 'OC', 'K', 'Transport for NSW / QLDTraffic / Transport Victoria', 'https://opendata.transport.nsw.gov.au/data/dataset/?tags=live+traffic', 'CC BY 4.0 (NSW/QLD datasets)', 'S', 'Rechecked Dec 29: NSW Live Traffic Cameras GeoJSON needs application key (stored, cameras.nsw, dated probe owed); QLDTraffic webcams API needs apikey — spec-printed shared key is still a key, register own by email (owner-tap queue); VIC free key. No keyless leg. Faded inert.', 'cameras.nsw'],
  ['Fiji', 'OC', 'G', 'Fiji Roads Authority / LTA', 'UNKNOWN', 'Enforcement speed cameras, excluded', 'N', 'Searched: FRA GIS road-status dashboard + LTA fixed/mobile speed cameras; no public traffic-camera feed verified.'],
  ['New Caledonia', 'OC', 'G', 'Province Sud / Nouméa', 'UNKNOWN', 'UNVERIFIED — no public source found', 'N', 'Searched (FR): vidéoprotection authorisations/private systems only; no official public road-camera portal verified.'],
  ['New Zealand', 'OC', 'W', 'NZTA Waka Kotahi Traffic and Travel API', 'https://nzta.govt.nz/about-us/our-data-and-official-information/use-our-data/about-the-apis', 'NZTA Traffic and Travel API terms — re-read before republication (catalogue marks dataset non-open)', 'S', 'Rechecked Dec 29: NZTA states APIs are open data, no account required, static images 100+ cameras; map stills already wired, no gateway action exists — licence-terms read owed before any new leg.'],
  ['Papua New Guinea', 'OC', 'G', 'Department of Works and Highways', 'UNKNOWN', 'UNVERIFIED — no official public source', 'N', 'Searched: only third-party camera indexes found; no official DOT/highway public camera portal/licence verified — third-party counts never wired.'],
  ['Solomon Is.', 'OC', 'G', 'UNKNOWN', 'UNKNOWN', 'UNVERIFIED — no public source found', 'N', 'Searched Honiara traffic cameras: no official public road-camera portal/feed verified.'],
  ['Vanuatu', 'OC', 'G', 'Vanuatu Police Force / PWD', 'UNKNOWN', 'UNVERIFIED — no public source found', 'N', 'Searched: police traffic operations only; no official public road-camera portal/feed verified.'],
];
const CLS: Record<string, WorldCamClass> = {
  W: 'WIRED_KEYLESS', C: 'CATALOG_OFFICIAL_LINK',
  K: 'KEYED_OR_AGREEMENT_FADED', G: 'NO_DATA_GAP',
};
const LAB: Record<string, WorldCamLabel> = {
  S: 'NEAR-LIVE_STILL', H: 'HLS_LINK', L: 'LINK_OUT', N: 'NONE',
};
export const WORLDCAMS2_AS_OC_ROWS: WorldCams2AsOcRow[] = ROWS.map((r) => ({
  country: r[0], region: r[1], cls: CLS[r[2]], provider: r[3], url: r[4],
  licence: r[5], label: LAB[r[6]], evidence: r[7], action: r[8] ?? null,
}));
/* No new keyless action: every candidate is catalog-licence-
 * unverified, keyed, enforcement, or already wired. */
export const WORLDCAMS2_AS_OC_NEW_ACTIONS: readonly string[] = [];
export const WORLDCAMS2_AS_OC_EXISTING_ACTIONS = [
  'cameras.hongkong', 'cameras.singapore', 'cameras.taiwan', 'cameras.nsw',
] as const;
export function worldCams2AsOcCounts() {
  const byRegion: Record<string, { total: number; byClass: Record<string, number> }> = {};
  const byClass: Record<string, number> = {};
  for (const r of WORLDCAMS2_AS_OC_ROWS) {
    byClass[r.cls] = (byClass[r.cls] ?? 0) + 1;
    const g = byRegion[r.region] ??= { total: 0, byClass: {} };
    g.total++; g.byClass[r.cls] = (g.byClass[r.cls] ?? 0) + 1;
  }
  return { total: WORLDCAMS2_AS_OC_ROWS.length, byClass, byRegion,
    catalog: WORLDCAMS2_AS_OC_ROWS.filter((r) => r.cls === 'CATALOG_OFFICIAL_LINK').map((r) => r.country),
    faded: WORLDCAMS2_AS_OC_ROWS.filter((r) => r.cls === 'KEYED_OR_AGREEMENT_FADED').map((r) => r.country),
    gaps: WORLDCAMS2_AS_OC_ROWS.filter((r) => r.cls === 'NO_DATA_GAP').map((r) => r.country),
  };
}
export function worldCams2AsOcProblems(): string[] {
  const p: string[] = [];
  const seen = new Set<string>();
  for (const r of WORLDCAMS2_AS_OC_ROWS) {
    if (seen.has(r.country)) p.push(`duplicate ${r.country}`);
    seen.add(r.country);
    if (!r.licence || !r.evidence) p.push(`missing licence/evidence ${r.country}`);
    if ((r.cls === 'WIRED_KEYLESS' || r.cls === 'CATALOG_OFFICIAL_LINK')
      && r.url === 'UNKNOWN') p.push(`wired/catalog without url ${r.country}`);
    if (r.cls === 'KEYED_OR_AGREEMENT_FADED'
      && !/queue|stored|key|registration/i.test(r.evidence))
      p.push(`faded without queue reason ${r.country}`);
    if (r.cls === 'NO_DATA_GAP' && r.label !== 'NONE')
      p.push(`gap labelled ${r.label} ${r.country}`);
    if (r.action && !(WORLDCAMS2_AS_OC_EXISTING_ACTIONS as readonly string[]).includes(r.action))
      p.push(`unknown action ${r.action}`);
  }
  const c = worldCams2AsOcCounts();
  if (c.byRegion.AS?.total !== 47) p.push(`AS ${c.byRegion.AS?.total} != 47`);
  if (c.byRegion.OC?.total !== 7) p.push(`OC ${c.byRegion.OC?.total} != 7`);
  const classSum = Object.values(c.byClass).reduce((a, b) => a + b, 0);
  if (classSum !== c.total) p.push('class parts do not sum to total');
  const regionSum = Object.values(c.byRegion).reduce((a, g) => a + g.total, 0);
  if (regionSum !== c.total) p.push('region parts do not sum to total');
  for (const g of Object.values(c.byRegion)) {
    const s = Object.values(g.byClass).reduce((a, b) => a + b, 0);
    if (s !== g.total) p.push('region class parts do not sum');
  }
  return p;
}
export const WORLDCAMS2_AS_OC_CAN_EXECUTE = false as const;
