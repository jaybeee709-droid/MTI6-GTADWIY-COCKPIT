/* World camera registry (owner Dec 26 21:03 EST): ALL free
 * authorized camera feeds around the world, honest states.
 * Existing map legs derive from CAMERA_SOURCES (single home,
 * no drift); new world legs are catalogued with licence,
 * attribution, access and consumer. Rules: public/authorized
 * only, no private cameras, no scraping, no face recognition,
 * no people tracking, no rebroadcast without licence. A still
 * is STILL, never live video; link-out stays link-out; blocked
 * stays blocked until unblocked (not a bad thing — a gate). */
import { CAMERA_SOURCES } from './worlds/WorldGlobe-camera-data';

export type CameraMedia = 'LIVE_VIDEO' | 'STILL' | 'STILL_OR_VIDEO_LINK' | 'LINK_OUT' | 'NONE';
export type CameraState =
  | 'WIRED_MAP' | 'WIRED_GATEWAY' | 'RECORDED_LIVE_DATED'
  | 'KEY_STORED_NOT_TESTED' | 'CANDIDATE_FREE' | 'LINK_OUT'
  | 'BLOCKED_AGREEMENT' | 'BLOCKED_APPROVAL' | 'BLOCKED_NO_OFFICIAL_API'
  | 'EMPTY_UPSTREAM';
export interface WorldCameraSource {
  id: string; label: string; region: string; country: string;
  media: CameraMedia; state: CameraState;
  access: 'KEYLESS' | 'FREE_KEY' | 'FREE_ACCOUNT' | 'APPROVAL' | 'NONE';
  consumer: string; docsUrl: string; licence: string; attribution: string;
  refresh: string; note: string;
}

const wired = (
  id: string, label: string, region: string, country: string,
  media: CameraMedia, state: CameraState, access: WorldCameraSource['access'],
  consumer: string, docsUrl: string, licence: string, attribution: string,
  refresh: string, note: string,
): WorldCameraSource => ({ id, label, region, country, media, state, access, consumer, docsUrl, licence, attribution, refresh, note });

/* Overlay for the 27+ map legs already wired in CAMERA_SOURCES.
 * Every CAMERA_SOURCES id must appear here (test-enforced). */
export const WIRED_CAMERA_META: Record<string, Omit<WorldCameraSource, 'id' | 'label'>> = {
  nycdot: { region: 'North America', country: 'USA — New York City', media: 'STILL', state: 'BLOCKED_AGREEMENT', access: 'APPROVAL', consumer: 'gateway cameras.nyc (403 BLOCKED_AGREEMENT, no ingest)', docsUrl: 'https://511ny.org/', licence: 'NYC DOT data-sharing agreement unsigned', attribution: 'NYCDOT', refresh: 'minutes if unblocked', note: 'Agreement requested 2026-12-18. Reachability is not rights. Blocked until signed — gate, not failure.' },
  windy: { region: 'Worldwide', country: 'Worldwide public webcams', media: 'STILL', state: 'RECORDED_LIVE_DATED', access: 'FREE_KEY', consumer: 'gateway cameras.windy + World Map markers', docsUrl: 'https://api.windy.com/webcams/docs', licence: 'Windy Webcams free tier terms', attribution: 'Webcams provided by windy.com — add a webcam', refresh: 'image token ~10 min, re-query', note: 'Gateway LIVE measured 2026-12-18 dated. Snapshot + age only, timelapse on player link, never live video, no cache/archive.' },
  caltrans: { region: 'North America', country: 'USA — California', media: 'STILL', state: 'WIRED_GATEWAY', access: 'KEYLESS', consumer: 'gateway cameras.california + map', docsUrl: 'https://cwwp2.dot.ca.gov/documentation/cctv/cctv.htm', licence: 'Caltrans Conditions of Use; bulk streaming 10+ needs written agreement', attribution: 'Caltrans', refresh: 'minutes', note: 'Stills wired; streaming URL not wired yet — STILL only until HLS leg lands.' },
  gdot: { region: 'North America', country: 'USA — Georgia', media: 'STILL', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map ArcGIS fetcher', docsUrl: 'https://www.dot.ga.gov/', licence: 'GDOT public ArcGIS service', attribution: 'GDOT', refresh: 'minutes', note: 'Snapshot may be plain HTTP — opens in tab, not inline.' },
  tfl: { region: 'Europe', country: 'UK — London', media: 'STILL', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map fetcher (TfL JamCams)', docsUrl: 'https://tfl.gov.uk/info-for/open-data-users/', licence: 'OGL v2.0 with TfL amendments', attribution: 'Powered by TfL Open Data', refresh: '2-3 min stills + short clip', note: 'Verify available flag per camera; feed restoration after 2024 incident noted in TfL FOI 2025.' },
  fl511: { region: 'North America', country: 'USA — Florida', media: 'STILL', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map fetcher', docsUrl: 'https://fl511.com/', licence: 'FDOT public feed terms', attribution: 'FL511 / FDOT', refresh: 'minutes', note: 'Public 511 cameras only.' },
  kytc: { region: 'North America', country: 'USA — Kentucky', media: 'STILL', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map fetcher', docsUrl: 'https://goky.ky.gov/', licence: 'KYTC public service', attribution: 'KYTC', refresh: 'minutes', note: 'Public DOT cameras.' },
  ortrip: { region: 'North America', country: 'USA — Oregon', media: 'STILL', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map fetcher', docsUrl: 'https://www.tripcheck.com/', licence: 'ODOT public service', attribution: 'ODOT TripCheck', refresh: 'minutes', note: 'Public DOT cameras.' },
  iadot: { region: 'North America', country: 'USA — Iowa', media: 'STILL', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map fetcher', docsUrl: 'https://www.511ia.org/', licence: 'Iowa DOT public service', attribution: 'Iowa DOT', refresh: 'minutes', note: 'Public DOT cameras.' },
  idot: { region: 'North America', country: 'USA — Illinois', media: 'STILL', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map fetcher', docsUrl: 'https://www.gettingaroundillinois.com/', licence: 'IDOT public service', attribution: 'IDOT', refresh: 'minutes', note: 'Public DOT cameras.' },
  wsdotarc: { region: 'North America', country: 'USA — Washington', media: 'STILL', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map ArcGIS fetcher (stills only)', docsUrl: 'https://wsdot.wa.gov/form/camera-use-agreement', licence: 'WSDOT stills public; video agreement media-only', attribution: 'WSDOT', refresh: 'minutes', note: 'Video BLOCKED for general use — stills only, never embed video.' },
  modot: { region: 'North America', country: 'USA — Missouri', media: 'STILL_OR_VIDEO_LINK', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map fetcher', docsUrl: 'https://traveler.modot.org/', licence: 'MoDOT public service', attribution: 'MoDOT', refresh: 'minutes', note: 'Public DOT cameras.' },
  mdchart: { region: 'North America', country: 'USA — Maryland', media: 'STILL_OR_VIDEO_LINK', state: 'WIRED_GATEWAY', access: 'KEYLESS', consumer: 'gateway cameras.maryland + map', docsUrl: 'https://chart.maryland.gov/', licence: 'MDOT SHA public service', attribution: 'MDOT SHA CHART', refresh: 'video link', note: 'Maryland serves HLS video links, not stills — link shown, never fake still.' },
  atd: { region: 'North America', country: 'USA — Austin, Texas', media: 'STILL', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map fetcher', docsUrl: 'https://data.austintexas.gov/', licence: 'Austin open data', attribution: 'City of Austin', refresh: 'minutes', note: 'Public city cameras.' },
  mctx: { region: 'North America', country: 'USA — Montgomery County, Texas', media: 'STILL_OR_VIDEO_LINK', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map fetcher', docsUrl: 'https://www.mctx.org/', licence: 'County public service', attribution: 'Montgomery County', refresh: 'minutes', note: 'Public cameras.' },
  mto: { region: 'North America', country: 'Canada — Ontario', media: 'STILL', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map fetcher', docsUrl: 'https://data.ontario.ca/dataset/traffic-cameras', licence: 'Open Government Licence – Ontario', attribution: 'Ontario 511 / Ministry of Transportation', refresh: 'minutes', note: 'Ontario 511 API key path also exists free; map leg keyless.' },
  nzta: { region: 'Oceania', country: 'New Zealand', media: 'STILL', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map fetcher', docsUrl: 'https://nzta.govt.nz/about-us/our-data-and-official-information/use-our-data/about-the-apis', licence: 'NZTA Traffic and Travel API terms — re-read before republication', attribution: 'NZTA Waka Kotahi', refresh: 'minutes', note: 'Stills wired; licence review owed for republication claims.' },
  txdot: { region: 'North America', country: 'USA — Texas', media: 'STILL', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map fetcher', docsUrl: 'https://www.txdot.gov/', licence: 'TxDOT public service', attribution: 'TxDOT', refresh: 'minutes', note: 'Public DOT cameras.' },
  cdot: { region: 'North America', country: 'USA — Colorado', media: 'STILL', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map fetcher', docsUrl: 'https://www.cotrip.org/', licence: 'CDOT public service', attribution: 'CDOT', refresh: 'minutes', note: 'Public DOT cameras.' },
  hidot: { region: 'North America', country: 'USA — Hawaii', media: 'STILL', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map fetcher', docsUrl: 'https://hidot.hawaii.gov/', licence: 'HIDOT public service (some ArcGIS token-gated)', attribution: 'HIDOT', refresh: 'minutes', note: 'Token-gated services stay unwired.' },
  la511: { region: 'North America', country: 'USA — Louisiana', media: 'STILL', state: 'WIRED_GATEWAY', access: 'KEYLESS', consumer: 'gateway cameras.louisiana + map', docsUrl: 'https://www.511la.org/', licence: '511LA public views', attribution: '511LA', refresh: 'minutes', note: 'Baton Rouge + St. George views; elsewhere GAP.' },
  utibi: { region: 'North America', country: 'USA — Utah', media: 'STILL', state: 'WIRED_GATEWAY', access: 'KEYLESS', consumer: 'gateway cameras.utah + map', docsUrl: 'https://www.udottraffic.utah.gov/', licence: 'UDOT public featured set', attribution: 'UDOT', refresh: 'minutes', note: '10 featured cameras keyless; statewide needs free UDOT key.' },
  carsmn: { region: 'North America', country: 'USA — Minnesota', media: 'STILL', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map CARS fetcher', docsUrl: 'https://511mn.org/', licence: 'Castle Rock CARS public JSON', attribution: 'MnDOT', refresh: 'minutes', note: 'JPEG preview used; HLS not used inline.' },
  carsin: { region: 'North America', country: 'USA — Indiana', media: 'STILL', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map CARS fetcher', docsUrl: 'https://511in.org/', licence: 'Castle Rock CARS public JSON', attribution: 'INDOT', refresh: 'minutes', note: 'JPEG preview used; HLS not used inline.' },
  carsks: { region: 'North America', country: 'USA — Kansas', media: 'STILL', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map CARS fetcher', docsUrl: 'https://www.kandrive.gov/', licence: 'Castle Rock CARS public JSON', attribution: 'KDOT', refresh: 'minutes', note: 'JPEG preview used; HLS not used inline.' },
  carsma: { region: 'North America', country: 'USA — Massachusetts', media: 'STILL', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map CARS fetcher', docsUrl: 'https://www.mass511.com/', licence: 'Castle Rock CARS public JSON', attribution: 'MassDOT', refresh: 'minutes', note: 'JPEG preview used; HLS not used inline.' },
  carsne: { region: 'North America', country: 'USA — Nebraska', media: 'STILL', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map CARS fetcher', docsUrl: 'https://511.nebraska.gov/', licence: 'Castle Rock CARS public JSON', attribution: 'NDOT Nebraska', refresh: 'minutes', note: 'JPEG preview used; HLS not used inline.' },
  toronto: { region: 'North America', country: 'Canada — Toronto', media: 'STILL', state: 'WIRED_MAP', access: 'KEYLESS', consumer: 'map ArcGIS fetcher (new Dec 26)', docsUrl: 'https://gis.toronto.ca/arcgis/rest/services/cot_geospatial2/FeatureServer/3', licence: 'City of Toronto open data', attribution: 'City of Toronto', refresh: 'minutes', note: 'Traffic Camera layer IMAGEURL stills; enforcement layers excluded.' },
};

/* New world legs: free authorized, catalogued honestly.
 * CANDIDATE = official free path verified, consumer next.
 * LINK_OUT = view at source only. BLOCKED = no official free
 * public API or approval pending — never scrape around it. */
export const WORLD_CAMERA_CANDIDATES: WorldCameraSource[] = [
  wired('nps-webcams', 'NPS park webcams', 'North America', 'USA — National Parks', 'STILL_OR_VIDEO_LINK', 'KEY_STORED_NOT_TESTED', 'FREE_KEY', 'gateway nps.parks key stored; webcams leg next', 'https://www.nps.gov/subjects/developer/api-documentation.htm', 'NPS / data.gov terms', 'National Park Service', 'streaming + stills per park', 'GET /webcams metadata; isStreaming flags real streams. Key in Netlify, dated test owed.'),
  wired('511ny', '511NY cameras', 'North America', 'USA — New York State', 'STILL_OR_VIDEO_LINK', 'BLOCKED_APPROVAL', 'APPROVAL', 'none until approved — do not re-apply', 'https://511ny.org/', '511NY developer terms if approved', 'powered by 511NY', 'minutes / some live video', 'Application submitted, manual review. Blocked until unblocked.'),
  wired('drivebc', 'DriveBC webcams', 'North America', 'Canada — British Columbia', 'STILL', 'CANDIDATE_FREE', 'KEYLESS', 'registry consumer next', 'https://api.open511.gov.bc.ca/help', 'Open Government Licence – BC (confirm webcam attribution)', 'DriveBC / BC Ministry', 'minutes', 'Open511 events separate from webcam catalogue.'),
  wired('finland-digitraffic', 'Finland road weather cameras', 'Europe', 'Finland', 'STILL', 'CANDIDATE_FREE', 'KEYLESS', 'registry consumer next', 'https://www.digitraffic.fi/en/road-traffic/', 'CC BY 4.0', 'Fintraffic / Digitraffic', '~10 min', 'Send Digitraffic-User header; check collectionStatus.'),
  wired('norway-datex', 'Norway DATEX CCTV', 'Europe', 'Norway', 'STILL', 'CANDIDATE_FREE', 'FREE_ACCOUNT', 'registry consumer next', 'https://data.norge.no/en/data-services/0ea48c82-baa4-3fbf-b8f2-ddb1b8acf3d9/traffic-information', 'NLOD 2.0', 'Statens vegvesen', 'minutes', 'HLS only if official record supplies it.'),
  wired('spain-dgt', 'Spain DGT cameras', 'Europe', 'Spain (excl. Catalonia/Basque)', 'STILL', 'CANDIDATE_FREE', 'KEYLESS', 'registry consumer next', 'https://nap.dgt.es/en/organization/dgt?organization=dgt', 'CC BY (NAP listing)', 'DGT', 'minutes', 'DATEX2 v3.7 pull.'),
  wired('germany-autobahn', 'Germany Autobahn webcams', 'Europe', 'Germany', 'STILL', 'EMPTY_UPSTREAM', 'KEYLESS', 'registry only — upstream lists none', 'https://autobahn.api.bund.dev/', 'Licence not stated — do not republish', 'Autobahn GmbH des Bundes', 'unknown', 'API answers but webcam lists empty on roads probed. Empty is not zero cameras forever.'),
  wired('singapore-lta', 'Singapore traffic images', 'Asia', 'Singapore', 'STILL', 'CANDIDATE_FREE', 'FREE_KEY', 'registry consumer next (free AccountKey)', 'https://datamall.lta.gov.sg/content/datamall/en/api-terms-of-service.html', 'Singapore Open Data Licence + LTA terms', 'LTA DataMall', '1-5 min; links expire ~15 min', 'Fetch fresh, never store expired links.'),
  wired('hongkong-td', 'Hong Kong traffic snapshots', 'Asia', 'Hong Kong', 'STILL', 'CANDIDATE_FREE', 'KEYLESS', 'registry consumer next', 'https://data.gov.hk/en-data/dataset/hk-td-tis_2-traffic-snapshot-images', 'DATA.GOV.HK terms, reuse with credit', 'Transport Department / DATA.GOV.HK', '2 min, 320x240', 'No Service image = unavailable, label honestly.'),
  wired('taiwan-motc', 'Taiwan freeway cameras', 'Asia', 'Taiwan', 'LINK_OUT', 'LINK_OUT', 'KEYLESS', 'link-out until dataset URL re-verified', 'https://data.gov.tw/', 'Open Government Data License Taiwan v1.0 (reported)', 'MOTC Freeway Bureau', 'minutes', 'Do not hard-code third-party feed URLs.'),
  wired('japan-jartic', 'Japan road cameras', 'Asia', 'Japan', 'LINK_OUT', 'BLOCKED_NO_OFFICIAL_API', 'NONE', 'link-out to operator only', 'https://www.jartic.or.jp/', 'No unified official camera API verified', 'JARTIC / NEXCO', 'n/a', 'Fragmented/session-gated. Never scrape iHighway/NEXCO.'),
  wired('nsw-livetraffic', 'NSW live traffic cameras', 'Oceania', 'Australia — New South Wales', 'STILL', 'CANDIDATE_FREE', 'FREE_KEY', 'registry consumer next (free Open Data key)', 'https://opendata.transport.nsw.gov.au/data/dataset/?tags=live+traffic', 'CC BY 4.0', 'Transport for NSW', 'minutes', 'GeoJSON image URL + GPS.'),
  wired('queensland-qldtraffic', 'Queensland traffic cameras', 'Oceania', 'Australia — Queensland', 'STILL', 'CANDIDATE_FREE', 'FREE_KEY', 'registry consumer next (register by email)', 'https://qldtraffic.qld.gov.au/', 'CC BY 4.0 AU', 'Queensland Government', 'minutes', 'Own API key only; never shared keys.'),
  wired('southafrica-sanral', 'SANRAL i-TRAFFIC', 'Africa', 'South Africa', 'LINK_OUT', 'LINK_OUT', 'KEYLESS', 'link-out only', 'https://www.i-traffic.co.za/faq', 'No open camera API; recorded footage POPIA-restricted', 'SANRAL i-TRAFFIC', 'site refresh', 'Never scrape; recorded CCTV blocked.'),
  wired('kenya-ntsa', 'Kenya NTSA cameras', 'Africa', 'Kenya', 'NONE', 'BLOCKED_NO_OFFICIAL_API', 'NONE', 'none', 'https://ntsa.go.ke/services/our-services', 'Enforcement systems, no public catalog', 'NTSA', 'n/a', 'Enforcement cameras excluded on purpose.'),
  wired('brazil-dnit', 'Brazil DNIT cameras', 'South America', 'Brazil', 'NONE', 'BLOCKED_NO_OFFICIAL_API', 'NONE', 'none', 'https://www.gov.br/dnit/', 'No official free camera API verified', 'DNIT', 'n/a', 'Do not scrape concessionaire pages.'),
  wired('earthcam', 'EarthCam', 'Worldwide', 'Worldwide landmarks', 'LINK_OUT', 'LINK_OUT', 'NONE', 'link-out only', 'https://www.earthcam.com/', 'Commercial — no embed/rebroadcast without permission', 'EarthCam', 'live at source', 'Commercial cameras last, only when needed + Daniel yes.'),
  wired('skylinewebcams', 'SkylineWebcams', 'Worldwide', 'Worldwide', 'LINK_OUT', 'LINK_OUT', 'NONE', 'link-out only', 'https://www.skylinewebcams.com/', 'No API; never scrape HLS', 'SkylineWebcams', 'live at source', 'Directory link-out only.'),
  wired('explore-org', 'explore.org live cams', 'Worldwide', 'Worldwide wildlife/ocean', 'LINK_OUT', 'LINK_OUT', 'KEYLESS', 'link-out (town fish/wildlife panels)', 'https://explore.org/livecams', 'View at source', 'explore.org', 'live at source', 'Official embeds only if terms allow; else link.'),
  wired('youtube-official', 'Official YouTube live embeds', 'Worldwide', 'Worldwide', 'LIVE_VIDEO', 'LINK_OUT', 'KEYLESS', '119-stream catalog embeds inline click-to-load (UNMEASURED until player shows)', 'https://www.youtube.com/', 'YouTube embed terms; channel must allow embedding', 'Channel owner', 'live when streaming', 'Catalogued streams labelled UNMEASURED, never claimed live blind.'),
];

export const WORLD_CAMERA_REGISTRY: WorldCameraSource[] = [
  ...CAMERA_SOURCES.map((s) => {
    const meta = WIRED_CAMERA_META[s.id];
    if (!meta) throw new Error(`camera registry missing meta for ${s.id}`);
    return { id: s.id, label: s.label, ...meta };
  }),
  ...WORLD_CAMERA_CANDIDATES,
];

export function worldCameraCounts() {
  const by = (k: (s: WorldCameraSource) => string) => {
    const out: Record<string, number> = {};
    for (const s of WORLD_CAMERA_REGISTRY) out[k(s)] = (out[k(s)] ?? 0) + 1;
    return out;
  };
  return {
    total: WORLD_CAMERA_REGISTRY.length,
    wiredMapLegs: CAMERA_SOURCES.length,
    byState: by((s) => s.state),
    byMedia: by((s) => s.media),
    byRegion: by((s) => s.region),
    blocked: WORLD_CAMERA_REGISTRY.filter((s) => s.state.startsWith('BLOCKED')).length,
    candidates: WORLD_CAMERA_REGISTRY.filter((s) => s.state === 'CANDIDATE_FREE').length,
    linkOut: WORLD_CAMERA_REGISTRY.filter((s) => s.state === 'LINK_OUT').length,
  };
}

export const camerasCovering = (lat: number, lon: number) =>
  CAMERA_SOURCES.filter((s) => lon >= s.bbox[0] && lat >= s.bbox[1] && lon <= s.bbox[2] && lat <= s.bbox[3])
    .map((s) => WORLD_CAMERA_REGISTRY.find((r) => r.id === s.id)!)
    .filter(Boolean);

export const searchWorldCameras = (q: string) => {
  const s = q.trim().toLowerCase();
  if (!s) return WORLD_CAMERA_REGISTRY;
  return WORLD_CAMERA_REGISTRY.filter((c) =>
    `${c.label} ${c.country} ${c.region} ${c.state} ${c.media}`.toLowerCase().includes(s));
};

export const WORLD_CAMERA_RULES = [
  'FREE + AUTHORIZED ONLY: official agency/open-data/public-listed sources. Commercial cameras last, only when needed, Daniel specific yes.',
  'NO PRIVATE CAMERAS. NO SCRAPING. NO FACE RECOGNITION. NO PEOPLE TRACKING. Enforcement cameras excluded.',
  'STILL IS STILL: snapshot/clip never labelled live video. LIVE only from a real stream + timestamp.',
  'BLOCKED IS A GATE, NOT A FAILURE: agreement/approval/no-API legs stay blocked until unblocked; never route around rights.',
  'SOURCE + LICENCE + ATTRIBUTION + TIMESTAMP with every frame. No source = GAP, never invented.',
] as const;
