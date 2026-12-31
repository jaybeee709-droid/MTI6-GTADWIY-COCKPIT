/* Lane B Africa gap hunt (owner Dec 29 2026). Every AF
 * NO_DATA_GAP row in research2928-worldcams (50 of 51 AF;
 * South Africa SANRAL i-TRAFFIC already CATALOG, rechecked
 * Dec 29: camera images on portal, recorded footage
 * POPIA/SAPS-only, no open API) hunted for OFFICIAL road/
 * highway authority traffic cameras. Result: 0 wired-keyless,
 * 1 catalog-official-link (Morocco ADM Trafic), 0 keyed-faded,
 * 49 gap-with-searched-evidence. Enforcement/ANPR/safe-city
 * systems excluded on purpose; internal control-room CCTV is
 * not a public feed. Reachable is not licensed: licence
 * UNVERIFIED unless stated. Stills would be NEAR-LIVE_STILL,
 * never live video. No scraping past terms/login/captcha,
 * no face/plate, no signup. Searched Dec 29 2026 (web search,
 * EN/FR/PT authority queries); aggregator counts (Argos/
 * GodsView/Windy) never used as official evidence. */
export type AfCamClass = 'WIRED_KEYLESS' | 'CATALOG_OFFICIAL_LINK'
  | 'KEYED_OR_AGREEMENT_FADED' | 'NO_DATA_GAP';
export interface AfCamRow {
  country: string; cls: AfCamClass; provider: string; url: string;
  licence: string; label: 'LINK_OUT' | 'NONE'; note: string;
  action: string | null;
}
/* [country, class C|G, provider/authority, url|UNKNOWN, note]
 * Wired/faded: none found, so no W/K rows and no gateway leg. */
type R = [string, string, string, string, string];
const ROWS: R[] = [
  ['Morocco', 'C', 'ADM Autoroutes du Maroc — ADM Trafic', 'https://admtrafic.ma', 'Official ADM service (adm.co.ma links admtrafic.ma; app listing: webcams at main toll plazas, real-time traffic). Link-out only; no documented keyless API, image licence UNVERIFIED, confirm web (not app-only) webcam access before any embed.'],
  ['Algeria', 'G', 'Algérienne des Autoroutes (ADA)', 'https://ada.dz/securite-autoroutiere/', 'ADA page: surveillance cameras feed control posts; public info via variable signs/FM/site. No public camera images/API found.'],
  ['Tunisia', 'G', 'Tunisie Autoroutes (STA)', 'https://www.tunisieautoroutes.tn/trafic-en-temps-reel/', 'Real-time traffic page exists; STA lists 172 exterior IP surveillance cameras internal. No public camera view/API verified.'],
  ['Egypt', 'G', 'Ministry of Transport ITS / MOI Traffic', 'UNKNOWN', 'ITS on 7 highways + panoramic/enforcement cameras, app/VMS info; radar/plate systems enforcement. No public camera feed found.'],
  ['Libya', 'G', 'Roads and Bridges Authority (UNVERIFIED name)', 'UNKNOWN', 'Searched with Sudan/Chad group; no official public traffic-camera portal found.'],
  ['W. Sahara', 'G', 'UNKNOWN (Moroccan-administered N1 corridor)', 'UNKNOWN', 'No territory road-authority camera portal found; ADM network does not verified-cover Laayoune/Dakhla. Disputed-status row kept as spine names it.'],
  ['Nigeria', 'G', 'LASTMA (Lagos) / FRSC', 'UNKNOWN', 'LASTMA drone/aerial traffic advisories found only on lastmahq.com, domain ownership UNVERIFIED (official: lastma.lagosstate.gov.ng, no camera portal verified); Lagos ANPR/ITS is enforcement, excluded. Re-probe official domain before catalog.'],
  ['Ghana', 'G', 'NRSA / Police MTTD TraffiTech-GH', 'UNKNOWN', 'Automated speed/red-light enforcement, locations not officially published. Excluded; no public monitoring feed.'],
  ['Senegal', 'G', 'AGEROUTE / SECAA Autoroute de l Avenir / ADS', 'UNKNOWN', 'Concessionaire traffic-status posts + planned video-enforcement pilot. No public camera portal found.'],
  ["Côte d'Ivoire", 'G', 'AGEROUTE / DGTTC / CGIM', 'UNKNOWN', 'ITS + video-verbalisation cameras feed CGIM control centre, enforcement. No public feed found.'],
  ['Cameroon', 'G', 'Ministry of Transport / Gendarmerie', 'UNKNOWN', 'Fixed speed cameras Yaoundé-Douala + ANPR enforcement. No public monitoring feed found.'],
  ['Mali', 'G', 'AGEROUTE Mali / ANASER (UNVERIFIED split)', 'UNKNOWN', 'Grouped Sahel search; no official public camera portal found.'],
  ['Mauritania', 'G', 'Ministry of Equipment and Transport', 'UNKNOWN', 'Grouped Sahel search; no official public camera portal found.'],
  ['Niger', 'G', 'Ministry of Equipment / road fund', 'UNKNOWN', 'Grouped Sahel search; no official public camera portal found.'],
  ['Burkina Faso', 'G', 'Ministry of Security Smart Burkina Faso / ONASER', 'UNKNOWN', 'Ouagadougou video-verbalisation + plate recognition control room, enforcement. No public feed.'],
  ['Benin', 'G', 'SIRAT / CNSR (UNVERIFIED split)', 'UNKNOWN', 'SECUROUTE vendor case study: radar/camera monitoring for agencies. No public official feed found.'],
  ['Togo', 'G', 'Ministry of Public Works / SAFER', 'UNKNOWN', 'Grouped West Africa search; no official public camera portal found.'],
  ['Guinea', 'G', 'GuinéeRoute (claimed official, UNVERIFIED)', 'https://www.guineeroute.com/en', 'Platform is field-agent inspection/enforcement/fines, admin portal; official status unverified, no public cameras.'],
  ['Guinea-Bissau', 'G', 'Ministry of Public Works / road fund', 'UNKNOWN', 'No official public camera portal found.'],
  ['Liberia', 'G', 'Ministry of Transport', 'https://www.mot.gov.lr/media/press-releases/ministry-transport-install-25-giant-size-traffic-lights-and-100-cameras', 'Announced 100 Monrovia cameras with plate recognition to control hub, enforcement/monitoring internal. No public feed.'],
  ['Sierra Leone', 'G', 'SLRA / SLRSA', 'UNKNOWN', 'Grouped search found enforcement operations only; no public camera portal.'],
  ['Gambia', 'G', 'National Roads Authority', 'UNKNOWN', 'Grouped search; no official public camera portal found.'],
  ['Chad', 'G', 'Ministry of Infrastructure', 'UNKNOWN', 'Grouped search; no official public camera portal found.'],
  ['Central African Rep.', 'G', 'Ministry of Equipment and Public Works', 'UNKNOWN', 'Grouped CEMAC search; no official public camera portal found.'],
  ['Congo', 'G', 'Ministry of Equipment / road fund', 'UNKNOWN', 'Grouped CEMAC search; no official public camera portal found.'],
  ['Dem. Rep. Congo', 'G', 'Office des Routes / CNPR', 'UNKNOWN', 'Kinshasa junction cameras are police/enforcement (traffic robots); aggregators index 0 traffic cams. No public authority feed.'],
  ['Gabon', 'G', 'Direction Générale de la Sécurité Routière', 'https://gouvernement.ga/2026/09/29/securite-routiere-les-cameras-de-surveillance-font-leur-arrivee-sur-les-routes-du-gabon/', 'Government: smart cameras for video-verbalisation in Grand Libreville, plate ID + fines. Enforcement, no public feed.'],
  ['Eq. Guinea', 'G', 'Ministry of Public Works', 'UNKNOWN', 'Grouped CEMAC search; no official public camera portal found.'],
  ['Kenya', 'G', 'NTSA / KeNHA', 'https://kenha.co.ke/document-category/notices/', 'Speed-camera enforcement on KeNHA/KURA roads, no official camera map/feed; third-party live-cam claims unverified and not wired.'],
  ['Tanzania', 'G', 'TANROADS / TARURA / DART', 'UNKNOWN', 'Road/BRT notices only in search; aggregator camera counts not official evidence. No public authority feed verified.'],
  ['Uganda', 'G', 'Ministry of Works and Transport / KCCA', 'UNKNOWN', 'Kampala Traffic Management Centre cameras internal (UNRA dissolved 2024); no public feed found.'],
  ['Rwanda', 'G', 'RTDA / Rwanda National Police', 'UNKNOWN', 'Fixed/mobile speed + red-light enforcement nationwide. Excluded; no public monitoring feed.'],
  ['Burundi', 'G', 'Agence Routière du Burundi', 'UNKNOWN', 'Grouped search; no official public camera portal found.'],
  ['Ethiopia', 'G', 'Ethiopian Roads Administration', 'UNKNOWN', 'Addis Ababa cameras are police command-centre surveillance; aggregators index 0 public cams. No public feed.'],
  ['Eritrea', 'G', 'Ministry of Public Works (UNVERIFIED road body)', 'UNKNOWN', 'Grouped Horn search; no official public camera portal found.'],
  ['Djibouti', 'G', 'Agence Djiboutienne des Routes', 'UNKNOWN', 'Grouped Horn search; no official public camera portal found.'],
  ['Somalia', 'G', 'Ministry of Public Works, Reconstruction and Housing', 'UNKNOWN', 'Road programmes/checkpoint surveillance only; no public camera portal found.'],
  ['Somaliland', 'G', 'Ministry of Transportation and Roads Development / RDA', 'UNKNOWN', 'Berbera corridor + licensing/tracking reforms; no public camera portal found.'],
  ['Sudan', 'G', 'General Directorate of Traffic', 'UNKNOWN', 'War-recovery traffic digitisation, radar/gates/drones planned, Khartoum surveillance internal. No public feed.'],
  ['S. Sudan', 'G', 'Ministry of Roads and Bridges / Traffic Police', 'UNKNOWN', 'Traffic-police presence/digital licensing only; no public camera portal found.'],
  ['Angola', 'G', 'INEA Instituto Nacional de Estradas', 'UNKNOWN', 'Luanda cameras are interior-ministry public-security surveillance. No public road-authority feed.'],
  ['Zambia', 'G', 'Road Development Agency / RTSA', 'UNKNOWN', 'RTSA AI enforcement cameras + planned SMART corridor monitoring. No public feed found.'],
  ['Zimbabwe', 'G', 'ZINARA / ZRP Smart Traffic Management System', 'UNKNOWN', 'Harare AI/ANPR intersection enforcement with fine portals. Excluded; no public monitoring feed.'],
  ['Botswana', 'G', 'Ministry of Transport and Infrastructure / Greater Gaborone TMC', 'UNKNOWN', 'Control-centre CCTV + automated enforcement announced. Internal only; no public feed.'],
  ['Namibia', 'G', 'Roads Authority', 'UNKNOWN', 'B2 surveillance + Windhoek/Walvis Bay contravention camera systems reported. No public feed found.'],
  ['Lesotho', 'G', 'Roads Directorate', 'UNKNOWN', 'Lead: Econet Telecom Lesotho webcast.etl.co.ls live traffic cameras (Maseru/border posts) is PRIVATE telecom, authority partnership/terms UNVERIFIED — not catalog-official until verified.'],
  ['eSwatini', 'G', 'Eswatini Roads Authority (new, ex Roads Department)', 'UNKNOWN', 'Mbabane smart-city IP cameras planned/internal. No public road-authority feed found.'],
  ['Mozambique', 'G', 'ANE / INATRO', 'UNKNOWN', 'Maputo remote traffic-control cameras internal/enforcement; ANE notices only. No public feed.'],
  ['Malawi', 'G', 'Roads Authority / DRTSS', 'https://www.ra.org.mw/about-us/', 'Road-safety/speed-camera enforcement warnings only; no public camera portal.'],
  ['Madagascar', 'G', 'Autorité Routière de Madagascar', 'UNKNOWN', 'Grouped search returned no Madagascar camera portal; no public feed verified.'],
];
export const AF_GAP_HUNTED = 50;
export const AF_CAM_ROWS: AfCamRow[] = ROWS.map(([country, c, provider, url, note]) => ({
  country, cls: c === 'C' ? 'CATALOG_OFFICIAL_LINK' : 'NO_DATA_GAP',
  provider, url, licence: 'UNVERIFIED — reachable is not licensed',
  label: c === 'C' ? 'LINK_OUT' : 'NONE', note, action: null,
}));
export function afCamCounts() {
  const byClass: Record<string, number> = {
    WIRED_KEYLESS: 0, CATALOG_OFFICIAL_LINK: 0,
    KEYED_OR_AGREEMENT_FADED: 0, NO_DATA_GAP: 0,
  };
  for (const r of AF_CAM_ROWS) byClass[r.cls]++;
  return { total: AF_CAM_ROWS.length, byClass,
    catalog: AF_CAM_ROWS.filter((r) => r.cls === 'CATALOG_OFFICIAL_LINK').map((r) => r.country),
    gap: AF_CAM_ROWS.filter((r) => r.cls === 'NO_DATA_GAP').map((r) => r.country) };
}
/* Integrator overrides for research2928-worldcams OV shape:
 * [country, class, provider, url, licence, label, note].
 * Only Morocco changes class; gap rows may replace UNKNOWN
 * defaults with named authority + searched evidence. */
export const AF_CAM_OVERRIDES = ROWS.map(([country, c, provider, url, note]) =>
  [country, c, provider, url, 'UNVERIFIED — reachable is not licensed',
    c === 'C' ? 'L' : 'N', note] as const);
export function afCamProblems(): string[] {
  const p: string[] = [];
  const seen = new Set<string>();
  for (const r of AF_CAM_ROWS) {
    if (seen.has(r.country)) p.push(`duplicate ${r.country}`);
    seen.add(r.country);
    if (r.country === 'South Africa') p.push('South Africa was not a gap row');
    if (r.cls === 'CATALOG_OFFICIAL_LINK' && !r.url.startsWith('https://'))
      p.push(`catalog without https url ${r.country}`);
    if (r.action !== null) p.push(`unexpected action ${r.country}`);
    if (!r.note || !r.provider) p.push(`missing evidence ${r.country}`);
  }
  const c = afCamCounts();
  if (c.total !== AF_GAP_HUNTED) p.push(`total ${c.total} != 50`);
  const sum = Object.values(c.byClass).reduce((a, b) => a + b, 0);
  if (sum !== c.total) p.push('class parts do not sum to total');
  return p;
}
export const WORLDCAMS2_AF_CAN_EXECUTE = false as const;
