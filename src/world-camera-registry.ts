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

export type CameraMedia = 'LIVE_VIDEO' | 'STILL' | 'STILL_OR_VIDEO_LINK' | 'LINK_OUT' | 'LOCATION_ONLY' | 'NONE';
export type CameraState =
  | 'WIRED_MAP' | 'WIRED_GATEWAY' | 'RECORDED_LIVE_DATED' | 'CONNECTION_TESTED_DATED'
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
  wired('drivebc', 'DriveBC webcams', 'North America', 'Canada — British Columbia', 'STILL', 'CONNECTION_TESTED_DATED', 'KEYLESS', 'gateway cameras.drivebc', 'https://api.open511.gov.bc.ca/help', 'Open Government Licence – BC (confirm webcam attribution)', 'DriveBC / BC Ministry', 'minutes', 'CONNECTION_TESTED 2026-12-27 ~08:35 EST Deploy Preview; dated stills, stale labelled, never live video. Open511 events separate.'),
  wired('finland-digitraffic', 'Finland road weather cameras', 'Europe', 'Finland', 'STILL', 'CONNECTION_TESTED_DATED', 'KEYLESS', 'gateway cameras.finland', 'https://www.digitraffic.fi/en/road-traffic/', 'CC BY 4.0', 'Fintraffic / Digitraffic', '~10 min', 'CONNECTION_TESTED 2026-12-27 ~08:35 EST Deploy Preview; dated stills, never live video. Digitraffic-User + gzip.'),
  wired('norway-datex', 'Norway DATEX CCTV', 'Europe', 'Norway', 'STILL', 'CANDIDATE_FREE', 'FREE_ACCOUNT', 'registry consumer next', 'https://data.norge.no/en/data-services/0ea48c82-baa4-3fbf-b8f2-ddb1b8acf3d9/traffic-information', 'NLOD 2.0', 'Statens vegvesen', 'minutes', 'HLS only if official record supplies it.'),
  wired('spain-dgt', 'Spain DGT cameras', 'Europe', 'Spain (excl. Catalonia/Basque)', 'STILL', 'CONNECTION_TESTED_DATED', 'KEYLESS', 'gateway cameras.spain', 'https://nap.dgt.es/en/organization/dgt?organization=dgt', 'CC BY (NAP listing)', 'DGT', 'minutes', 'CONNECTION_TESTED 2026-12-27 ~08:35 EST Deploy Preview; dated stills, never live video. DATEX2 v3.7 pull.'),
  wired('germany-autobahn', 'Germany Autobahn webcams', 'Europe', 'Germany', 'STILL', 'EMPTY_UPSTREAM', 'KEYLESS', 'registry only — upstream lists none', 'https://autobahn.api.bund.dev/', 'Licence not stated — do not republish', 'Autobahn GmbH des Bundes', 'unknown', 'API answers but webcam lists empty on roads probed. Empty is not zero cameras forever.'),
  wired('singapore-lta', 'Singapore traffic images', 'Asia', 'Singapore', 'STILL', 'CANDIDATE_FREE', 'FREE_KEY', 'registry consumer next (free AccountKey)', 'https://datamall.lta.gov.sg/content/datamall/en/api-terms-of-service.html', 'Singapore Open Data Licence + LTA terms', 'LTA DataMall', '1-5 min; links expire ~15 min', 'Fetch fresh, never store expired links.'),
  wired('hongkong-td', 'Hong Kong traffic snapshots', 'Asia', 'Hong Kong', 'STILL', 'CONNECTION_TESTED_DATED', 'KEYLESS', 'gateway cameras.hongkong', 'https://data.gov.hk/en-data/dataset/hk-td-tis_2-traffic-snapshot-images', 'DATA.GOV.HK terms, reuse with credit', 'Transport Department / DATA.GOV.HK', '2 min, 320x240', 'CONNECTION_TESTED 2026-12-27 ~08:35 EST Deploy Preview; 2-min snapshots, never live video. No Service image = unavailable.'),
  wired('taiwan-motc', 'Taiwan freeway cameras', 'Asia', 'Taiwan', 'STILL_OR_VIDEO_LINK', 'CANDIDATE_FREE', 'KEYLESS', 'registry consumer next (keyless bureau feeds)', 'https://data.gov.tw/', 'Open Government Data License Taiwan v1.0 (reported)', 'MOTC Freeway Bureau', 'minutes', 'Do not hard-code third-party feed URLs.'),
  wired('japan-jartic', 'Japan road cameras', 'Asia', 'Japan', 'LINK_OUT', 'BLOCKED_NO_OFFICIAL_API', 'NONE', 'link-out to operator only', 'https://www.jartic.or.jp/', 'No unified official camera API verified', 'JARTIC / NEXCO', 'n/a', 'Fragmented/session-gated. Never scrape iHighway/NEXCO.'),
  wired('nsw-livetraffic', 'NSW live traffic cameras', 'Oceania', 'Australia — New South Wales', 'STILL', 'CANDIDATE_FREE', 'FREE_KEY', 'registry consumer next (free Open Data key)', 'https://opendata.transport.nsw.gov.au/data/dataset/?tags=live+traffic', 'CC BY 4.0', 'Transport for NSW', 'minutes', 'GeoJSON image URL + GPS.'),
  wired('queensland-qldtraffic', 'Queensland traffic cameras', 'Oceania', 'Australia — Queensland', 'STILL', 'CANDIDATE_FREE', 'FREE_KEY', 'registry consumer next (register by email)', 'https://qldtraffic.qld.gov.au/', 'CC BY 4.0 AU', 'Queensland Government', 'minutes', 'Own API key only; never shared keys.'),
  wired('southafrica-sanral', 'SANRAL i-TRAFFIC', 'Africa', 'South Africa', 'LINK_OUT', 'LINK_OUT', 'KEYLESS', 'link-out only', 'https://www.i-traffic.co.za/faq', 'No open camera API; recorded footage POPIA-restricted', 'SANRAL i-TRAFFIC', 'site refresh', 'Never scrape; recorded CCTV blocked.'),
  wired('kenya-ntsa', 'Kenya NTSA cameras', 'Africa', 'Kenya', 'NONE', 'BLOCKED_NO_OFFICIAL_API', 'NONE', 'none', 'https://ntsa.go.ke/services/our-services', 'Enforcement systems, no public catalog', 'NTSA', 'n/a', 'Enforcement cameras excluded on purpose.'),
  wired('brazil-dnit', 'Brazil DNIT cameras', 'South America', 'Brazil', 'NONE', 'BLOCKED_NO_OFFICIAL_API', 'NONE', 'none', 'https://www.gov.br/dnit/', 'No official free camera API verified', 'DNIT', 'n/a', 'Do not scrape concessionaire pages.'),
  wired('earthcam', 'EarthCam', 'Worldwide', 'Worldwide landmarks', 'LINK_OUT', 'LINK_OUT', 'NONE', 'link-out only', 'https://www.earthcam.com/', 'Commercial — no embed/rebroadcast without permission', 'EarthCam', 'live at source', 'Commercial cameras last, only when needed + Daniel yes.'),
  wired('skylinewebcams', 'SkylineWebcams', 'Worldwide', 'Worldwide', 'LINK_OUT', 'LINK_OUT', 'NONE', 'link-out only', 'https://www.skylinewebcams.com/', 'No API; never scrape HLS', 'SkylineWebcams', 'live at source', 'Directory link-out only.'),
  wired('explore-org', 'explore.org live cams', 'Worldwide', 'Worldwide wildlife/ocean', 'LINK_OUT', 'LINK_OUT', 'KEYLESS', 'link-out (town fish/wildlife panels)', 'https://explore.org/livecams', 'View at source', 'explore.org', 'live at source', 'Official embeds only if terms allow; else link.'),

  wired('ohio-ohgo', 'Ohio OHGO cameras', 'North America', 'USA — Ohio', 'STILL', 'CANDIDATE_FREE', 'FREE_KEY', 'registry consumer next (free key)', 'https://publicapi.ohgo.com/docs/v1/cameras', 'Public domain (ODOT)', 'OHGO / ODOT', '~5s snapshots', 'Highway stills, no HLS in API.'),
  wired('nc-drivenc', 'North Carolina DriveNC cameras', 'North America', 'USA — North Carolina', 'STILL_OR_VIDEO_LINK', 'CANDIDATE_FREE', 'FREE_KEY', 'registry consumer next (free key)', 'https://www.drivenc.gov/developers/doc', 'DriveNC developer terms', 'NCDOT / DriveNC', 'minutes / HLS where supplied', 'Still + VideoUrl schema.'),
  wired('az511', 'Arizona AZ511 cameras', 'North America', 'USA — Arizona', 'STILL', 'CANDIDATE_FREE', 'FREE_KEY', 'registry consumer next (free key)', 'https://www.az511.gov/developers/doc', 'AZ511 developer terms', 'ADOT / AZ511', 'minutes', 'Stills only in schema.'),
  wired('idaho511', 'Idaho 511 cameras', 'North America', 'USA — Idaho', 'STILL', 'CANDIDATE_FREE', 'FREE_KEY', 'registry consumer next (free key)', 'https://511.idaho.gov/developers/doc', 'Idaho 511 developer terms', 'ITD', 'minutes', 'Stills only in schema.'),
  wired('alaska511', 'Alaska 511 cameras', 'North America', 'USA — Alaska', 'STILL', 'CANDIDATE_FREE', 'FREE_KEY', 'registry consumer next (free key, reviewed)', 'https://511.alaska.gov/developers/doc', 'Alaska 511 developer terms', 'Alaska DOT&PF', 'minutes', 'Stills only in schema.'),
  wired('seattle-sdot', 'Seattle SDOT traffic cameras', 'North America', 'USA — Seattle, Washington', 'LOCATION_ONLY', 'CONNECTION_TESTED_DATED', 'KEYLESS', 'gateway cameras.seattle (locations only)', 'https://data.seattle.gov/d/arwg-tb5h', 'PDDL (Seattle GIS)', 'SDOT / WSDOT', 'minutes', 'CONNECTION_TESTED 2026-12-27 ~08:35 EST Deploy Preview, LOCATION_ONLY: no image field, still URL never derived.'),
  wired('kingcounty-cams', 'King County traffic cameras', 'North America', 'USA — King County, Washington', 'STILL', 'CONNECTION_TESTED_DATED', 'KEYLESS', 'gateway cameras.kingcounty', 'https://gismaps.kingcounty.gov/arcgis/rest/services/RoadAlerts/KingCo_Traffic_Cameras/MapServer', 'Public ArcGIS service', 'King County Roads Services', 'minutes', 'CONNECTION_TESTED 2026-12-27 ~08:35 EST Deploy Preview; dated stills, never live video. Public outFields only.'),
  wired('usgs-ashcam', 'USGS Ashcam volcano cameras', 'North America', 'USA — Alaska volcanoes', 'STILL', 'CONNECTION_TESTED_DATED', 'KEYLESS', 'gateway cameras.ashcam', 'https://www.usgs.gov/observatories/avo', 'USGS public domain', 'USGS Alaska Volcano Observatory', 'minutes', 'CONNECTION_TESTED 2026-12-27 ~08:35 EST Deploy Preview; dated stills, never live video; not a safety source.'),
  wired('nvroads', 'Nevada NVRoads cameras', 'North America', 'USA — Nevada', 'STILL_OR_VIDEO_LINK', 'BLOCKED_APPROVAL', 'APPROVAL', 'none — developer keys paused', 'https://www.nvroads.com/developers/doc', 'NVRoads developer terms', 'Nevada DOT', 'stills + HLS schema', 'API under review, keys not approved currently. Blocked until reopened.'),
  wired('wi511', 'Wisconsin 511 cameras', 'North America', 'USA — Wisconsin', 'STILL_OR_VIDEO_LINK', 'BLOCKED_AGREEMENT', 'APPROVAL', 'none until written consent', 'https://511wi.gov/developers/resources', 'WisDOT copyright, consent required', 'WisDOT', 'stills + live video', 'Public/commercial use needs explicit prior written consent.'),
  wired('pa511', 'Pennsylvania 511PA cameras', 'North America', 'USA — Pennsylvania', 'LIVE_VIDEO', 'BLOCKED_AGREEMENT', 'APPROVAL', 'none until video sharing licence', 'https://www.pa.gov/services/penndot/request-access-to-transportation-related-data-feeds', 'PennDOT Non-Exclusive Video Sharing License', 'PennDOT', 'live HLS', 'Free by request + licence agreement.'),
  wired('tn-smartway', 'Tennessee TDOT SmartWay cameras', 'North America', 'USA — Tennessee', 'LIVE_VIDEO', 'BLOCKED_APPROVAL', 'APPROVAL', 'none until TDOT approval', 'https://www.tn.gov/tdot/traffic-operations-division/motorist-information/smartway-api-request.html', 'No public reuse licence', 'TDOT', 'live at source', 'API by request, internal-use framing.'),
  wired('va-smarterroads', 'Virginia VDOT cameras', 'North America', 'USA — Virginia', 'STILL', 'BLOCKED_APPROVAL', 'APPROVAL', 'none until data sharing agreement', 'https://smarterroads.vdot.virginia.gov/faq', 'VDOT Data Sharing Use Agreement', 'VDOT', 'minutes', 'Camera dataset inside portal unconfirmed.'),
  wired('de-deldot', 'Delaware DelDOT cameras', 'North America', 'USA — Delaware', 'LIVE_VIDEO', 'BLOCKED_AGREEMENT', 'APPROVAL', 'none — partner feeds B2B/B2G', 'https://tmc.deldot.gov/json/', 'No explicit reuse licence', 'DelDOT', 'live at source', 'Partner JSON feeds, not consumer.'),
  wired('houston-transtar', 'Houston TranStar cameras', 'North America', 'USA — Houston, Texas', 'STILL', 'BLOCKED_AGREEMENT', 'APPROVAL', 'none until TranStar/TxDOT permission', 'https://traffic.houstontranstar.org/datafeed/datafeed_info.aspx', 'TranStar/TxDOT terms', 'Houston TranStar', '~3 min stills', 'Camera embedding by written permission.'),
  wired('sweden-trafikverket', 'Sweden Trafikverket cameras', 'Europe', 'Sweden', 'STILL', 'CANDIDATE_FREE', 'FREE_KEY', 'registry consumer next (free key)', 'https://api.trafikinfo.trafikverket.se/', 'CC0 1.0', 'Trafikverket', 'minutes', 'Camera PhotoUrl + PhotoTime.'),
  wired('austria-asfinag', 'Austria ASFINAG webcams', 'Europe', 'Austria', 'STILL', 'CANDIDATE_FREE', 'FREE_ACCOUNT', 'registry consumer next (confirm webcam terms)', 'https://contentportal.asfinag.at/about', 'CC BY 4.0 + ASFINAG supplementary terms', 'ASFINAG', 'minutes', 'Confirm webcam package terms before embedding.'),
  wired('scotland-traffic', 'Traffic Scotland cameras', 'Europe', 'UK — Scotland', 'STILL', 'BLOCKED_AGREEMENT', 'APPROVAL', 'none until approved registration', 'https://www.traffic.gov.scot/traffic-scotland-developer-hub', 'Crown copyright custom terms', 'Traffic Scotland', 'minutes', 'FTP stills service by agreement, no direct hyperlinking.'),
  wired('wales-traffic', 'Traffic Wales cameras', 'Europe', 'UK — Wales', 'STILL', 'BLOCKED_AGREEMENT', 'APPROVAL', 'none until application approved', 'http://traffic.wales/developers', 'Custom additional terms', 'Traffic Wales', '5 min', 'Restricted camera server + DATEX metadata.'),
  wired('korea-molit', 'South Korea MOLIT CCTV', 'Asia', 'South Korea', 'STILL_OR_VIDEO_LINK', 'CANDIDATE_FREE', 'FREE_KEY', 'registry consumer next (free service key)', 'https://www.data.go.kr/data/15040466/openapi.do', 'Public Nuri Type 1 (attribution)', 'MOLIT', 'per API', 'Confirm still vs stream on application.'),
  wired('quebec511', 'Québec 511 cameras', 'North America', 'Canada — Québec', 'STILL_OR_VIDEO_LINK', 'CANDIDATE_FREE', 'KEYLESS', 'registry consumer next (metadata; video link-out)', 'https://ouvert.canada.ca/data/dataset/d2f1dce5-35c5-4bb5-a54c-3b8ec9ac9de9', 'CC BY 4.0 dataset; video embed unconfirmed', 'MTMD / Québec 511', '2-4 min loops', 'Metadata keyless; clips link out until terms confirm.'),
  wired('alberta511', 'Alberta 511 cameras', 'North America', 'Canada — Alberta', 'STILL', 'CANDIDATE_FREE', 'FREE_KEY', 'registry consumer next (developer key)', 'https://511.alberta.ca/help/endpoint/cameras', 'Custom terms, confirm before republishing', '511 Alberta', 'minutes', 'GET Cameras API.'),
  wired('manitoba511', 'Manitoba 511 cameras', 'North America', 'Canada — Manitoba', 'STILL', 'CANDIDATE_FREE', 'FREE_KEY', 'registry consumer next (free key)', 'https://www.manitoba511.ca/developers/doc', 'OpenMB licence', 'Manitoba 511', 'minutes', 'GET Cameras API.'),
  wired('nb511', 'New Brunswick 511 cameras', 'North America', 'Canada — New Brunswick', 'STILL', 'CANDIDATE_FREE', 'FREE_KEY', 'registry consumer next (free key)', 'https://511.gnb.ca/developers/doc', 'Custom terms', '511 NB', 'minutes', 'REST Cameras resource.'),
  wired('nl511', 'Newfoundland 511 cameras', 'North America', 'Canada — Newfoundland & Labrador', 'STILL', 'CANDIDATE_FREE', 'FREE_KEY', 'registry consumer next (free key)', 'https://nl511.ca/developers/doc', 'Custom 511 terms', '511NL', 'minutes', 'Developer API cameras.'),
  wired('yukon511', 'Yukon 511 cameras', 'North America', 'Canada — Yukon', 'STILL', 'CANDIDATE_FREE', 'FREE_KEY', 'registry consumer next (free key)', 'https://511yukon.ca', 'Custom terms', '511 Yukon', 'minutes', 'GET Cameras API.'),
  wired('nasa-iss-youtube', 'NASA ISS / Earth views (YouTube)', 'Worldwide', 'Orbit — ISS', 'LIVE_VIDEO', 'LINK_OUT', 'KEYLESS', 'official embed click-to-load when ID resolved from NASA', 'https://www.nasa.gov/Live/', 'YouTube embed terms; NASA public', 'NASA', 'live when streaming', 'IDs rotate; dark = orbital night. Never hardcode aggregator IDs.'),
  wired('usgs-volcano-youtube', 'USGS volcano webcams (YouTube)', 'North America', 'USA — Hawaii volcanoes', 'LIVE_VIDEO', 'LINK_OUT', 'KEYLESS', 'official embed click-to-load from USGS page', 'https://www.usgs.gov/volcanoes/kilauea/summit-webcams', 'YouTube embed terms', 'USGS', 'live when streaming', 'Kilauea V1/V2/V3 cams; not a safety source.'),
  wired('cornell-birdcams', 'Cornell Lab Bird Cams', 'North America', 'USA — university wildlife', 'LIVE_VIDEO', 'LINK_OUT', 'KEYLESS', 'official embed/link-out per cam', 'https://www.allaboutbirds.org/cams/cornell-lab-feederwatch/', 'Operator terms / YouTube embed', 'Cornell Lab of Ornithology', 'live daylight', 'Business/university public cam pattern.'),
  wired('monterey-aquarium-cams', 'Monterey Bay Aquarium cams', 'North America', 'USA — California aquarium', 'LIVE_VIDEO', 'LINK_OUT', 'KEYLESS', 'link-out unless YouTube embed on', 'https://www.montereybayaquarium.org/cams-videos/live-cams', 'Operator terms', 'Monterey Bay Aquarium', 'mostly 7am-7pm PT', '11 cams, honest hours.'),
  wired('feratel-partner', 'feratel panorama webcams', 'Europe', 'Europe ski/tourism', 'LIVE_VIDEO', 'BLOCKED_APPROVAL', 'APPROVAL', 'none until partner approval (free)', 'https://www.feratel.com/en/feratel-online-partners', 'Partner embed licence', 'feratel / operators', 'live', '1000+ ski/tourism cams, free approved partner embed. Daniel yes to apply.'),
  wired('panomax-partner', 'Panomax 360 webcams', 'Worldwide', 'Worldwide tourism/ski/port', 'LIVE_VIDEO', 'BLOCKED_APPROVAL', 'APPROVAL', 'none until partner approval', 'https://www.panomax.com/en/content-distribution', 'Partner API, no extra fee approved use', 'Panomax / operators', 'live', 'Application + review. Daniel yes to apply.'),
  wired('surfline-cams', 'Surfline surf cams', 'Worldwide', 'Worldwide beaches', 'LINK_OUT', 'LINK_OUT', 'NONE', 'link-out only — commercial embed', 'https://support.surfline.com/hc/en-us/articles/13883563949979-Can-we-embed-a-forecast-or-a-cam-to-our-website', 'Commercial terms', 'Surfline', 'live at source', 'Free surf alternative: explore.org Big Surf.'),
  wired('webcamtaxi', 'Webcamtaxi directory', 'Worldwide', 'Worldwide cities/ports/beaches', 'LINK_OUT', 'LINK_OUT', 'KEYLESS', 'discovery + link-out only', 'https://www.webcamtaxi.com/en/about-us.html', 'No API/embed licence found', 'Webcamtaxi / operators', 'live at source', 'Never scrape pages/players.'),
  wired('youtube-official', 'Official YouTube live embeds', 'Worldwide', 'Worldwide', 'LIVE_VIDEO', 'LINK_OUT', 'KEYLESS', '119-stream catalog embeds inline click-to-load (UNMEASURED until player shows)', 'https://www.youtube.com/', 'YouTube embed terms; channel must allow embedding', 'Channel owner', 'live when streaming', 'Catalogued streams labelled UNMEASURED, never claimed live blind.'),
];


/* Coverage matrix (owner Dec 26 21:29): every US state + DC/PR
 * and world regions accounted for — wired, candidate, blocked,
 * or NO_OFFICIAL_FREE_API. Public map alone is not a licence;
 * undocumented backends excluded. Private/enforcement excluded. */
export const US_CAMERA_COVERAGE: Record<string, string> = {
  AL:'NO_OFFICIAL_FREE_API', AK:'CANDIDATE_FREE alaska511', AZ:'CANDIDATE_FREE az511', AR:'NO_OFFICIAL_FREE_API',
  CA:'WIRED caltrans', CO:'WIRED cdot', CT:'NO_OFFICIAL_FREE_API (API has no cameras)', DE:'BLOCKED_AGREEMENT de-deldot',
  DC:'NO_OFFICIAL_FREE_API', FL:'WIRED fl511', GA:'WIRED gdot', HI:'WIRED hidot', ID:'CANDIDATE_FREE idaho511',
  IL:'WIRED idot', IN:'WIRED carsin', IA:'WIRED iadot', KS:'WIRED carsks', KY:'WIRED kytc', LA:'WIRED la511',
  ME:'NO_OFFICIAL_FREE_API (New England 511 map only)', MD:'WIRED mdchart', MA:'WIRED carsma (partner route caution)',
  MI:'NO_OFFICIAL_FREE_API', MN:'WIRED carsmn', MS:'NO_OFFICIAL_FREE_API', MO:'WIRED modot', MT:'NO_OFFICIAL_FREE_API',
  NE:'WIRED carsne', NV:'BLOCKED_APPROVAL nvroads keys paused', NH:'NO_OFFICIAL_FREE_API', NJ:'NO_OFFICIAL_FREE_API',
  NM:'NO_OFFICIAL_FREE_API', NY:'BLOCKED_APPROVAL 511ny + BLOCKED_AGREEMENT nycdot', NC:'CANDIDATE_FREE nc-drivenc',
  ND:'NO_OFFICIAL_FREE_API', OH:'CANDIDATE_FREE ohio-ohgo public domain', OK:'NO_OFFICIAL_FREE_API', OR:'WIRED ortrip',
  PA:'BLOCKED_AGREEMENT pa511', RI:'NO_OFFICIAL_FREE_API', SC:'NO_OFFICIAL_FREE_API', SD:'NO_OFFICIAL_FREE_API',
  TN:'BLOCKED_APPROVAL tn-smartway', TX:'WIRED txdot/atd/mctx, Houston BLOCKED', UT:'WIRED utibi', VT:'NO_OFFICIAL_FREE_API',
  VA:'BLOCKED_APPROVAL va-smarterroads', WA:'WIRED wsdotarc/seattle/kingcounty', WV:'NO_OFFICIAL_FREE_API',
  WI:'BLOCKED_AGREEMENT wi511', WY:'NO_OFFICIAL_FREE_API', PR:'NO_OFFICIAL_FREE_API',
};
export const WORLD_CAMERA_COVERAGE: Record<string, string> = {
  Canada:'WIRED Ontario/Toronto; CANDIDATE DriveBC/Quebec/Alberta/Manitoba/NB/NL/Yukon; SK/NS program-only; PEI/NT/NU none',
  UK:'WIRED London TfL; Scotland/Wales BLOCKED_AGREEMENT; England NO_OFFICIAL_FREE_API',
  Europe:'CANDIDATE Finland/Norway/Spain/Sweden/Austria; Germany EMPTY_UPSTREAM; IE/FR/NL/BE/CH/IT/PT/DK/PL/GR/TR NO_OFFICIAL_FREE_API; Czech watchlist',
  Asia:'CANDIDATE Singapore/HongKong/Taiwan/Korea; Japan BLOCKED; IL/AE/IN/TH/ID/MY/PH/VN/CN NO_OFFICIAL_FREE_API',
  Oceania:'WIRED NZ; CANDIDATE NSW/Queensland; other AU states NO_OFFICIAL_FREE_API',
  Africa:'SouthAfrica LINK_OUT; Kenya BLOCKED enforcement excluded; EG/NG NO_OFFICIAL_FREE_API',
  LatinAmerica:'Brazil BLOCKED; MX/AR/CL/CO/PE NO_OFFICIAL_FREE_API',
  Business:'Windy free tier WIRED; feratel/Panomax partner BLOCKED_APPROVAL free; EarthCam/Skyline/Surfline commercial LINK_OUT; operator YouTube embed-only',
  YouTube:'YES — official embeds click-to-load youtube-nocookie, owner embedding on, UNMEASURED until player shows; NASA ISS/USGS/explore.org/Cornell seeded',
};
export const CAMERA_SCOPES = ['country','state/province','city','town','highway','street','business','nature','orbit','youtube'] as const;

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
    connectionTestedDated: WORLD_CAMERA_REGISTRY.filter((s) => s.state === 'CONNECTION_TESTED_DATED').length,
    locationOnly: WORLD_CAMERA_REGISTRY.filter((s) => s.media === 'LOCATION_ONLY').length,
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
