/* World traffic-camera coverage (owner Dec 29 11:09 EST:
 * "We need the whole entire world traffic cameras").
 * Per-country classification over the EXISTING geo spine
 * (js/data/world-map.js via town-cameras: 177 countries —
 * measured in code Dec 29, not 184) + 2 supplemental wired
 * territories absent from that spine (Hong Kong, Singapore).
 * Classes: WIRED_KEYLESS (gateway/map leg exists today),
 * CATALOG_OFFICIAL_LINK (named official portal, view there),
 * KEYED_OR_AGREEMENT_FADED (free key/account/agreement =
 * owner-tap queue, faded inert), NO_DATA_GAP (no verified
 * public camera source; named authority where known).
 * Reachable is not licensed: licence state carried per row,
 * UNVERIFIED where only a portal was confirmed. Stills are
 * NEAR-LIVE_STILL, never live video; HLS only where the
 * official record supplies it. No private/enforcement
 * cameras, no ID/plate/face tracking, no scraping past
 * terms/logins. Whole-world is NOT done: NO_DATA_GAP rows
 * are the owed list (see docs). Panel must lazy-load this
 * module (data-driven, terse encoding). */
export type WorldCamClass = 'WIRED_KEYLESS' | 'CATALOG_OFFICIAL_LINK'
  | 'KEYED_OR_AGREEMENT_FADED' | 'NO_DATA_GAP';
export type WorldCamRegion = 'NA' | 'SA' | 'EU' | 'AF' | 'AS' | 'OC' | 'AN';
export type WorldCamLabel = 'NEAR-LIVE_STILL' | 'HLS_LINK' | 'LINK_OUT'
  | 'LOCATION_ONLY' | 'NONE';
export interface WorldCamRow {
  country: string; region: WorldCamRegion; cls: WorldCamClass;
  provider: string; url: string; licence: string;
  label: WorldCamLabel; note: string; action: string | null;
  supplemental: boolean;
}
export const WORLD_CAM_REGION_NAMES: Record<WorldCamRegion, string> = {
  NA: 'North America', SA: 'South America', EU: 'Europe', AF: 'Africa',
  AS: 'Asia', OC: 'Oceania', AN: 'Antarctica',
};
/* Existing gateway camera actions at base b7c6b15 (census
 * cameras family, 14) + Lane B Dec 29 (austin/iceland).
 * New Lane E actions must never duplicate these. */
export const EXISTING_CAMERA_ACTIONS = [
  'cameras.nyc', 'cameras.california', 'cameras.maryland',
  'cameras.louisiana', 'cameras.utah', 'cameras.windy', 'cameras.nsw',
  'cameras.seattle', 'cameras.kingcounty', 'cameras.finland',
  'cameras.hongkong', 'cameras.spain', 'cameras.drivebc', 'cameras.ashcam',
  'austin.cameras', 'iceland.webcams',
] as const;
export const WORLDCAMS_NEW_ACTIONS = [
  'cameras.singapore', 'cameras.calgary', 'cameras.livetrafficcam',
  'cameras.quebec', 'cameras.taiwan', 'cameras.medellin',
  'cameras.ottawa', 'cameras.norway',
] as const;

/* Spine: "Country|REGION;..." exactly the 177 geo countries. */
const SPINE =
  'Fiji|OC;Tanzania|AF;W. Sahara|AF;Canada|NA;United States of America|NA;Kazakhstan|AS;Uzbekistan|AS;Papua New G' +
  'uinea|OC;Indonesia|AS;Argentina|SA;Chile|SA;Dem. Rep. Congo|AF;Somalia|AF;Kenya|AF;Sudan|AF;Chad|AF;Haiti|NA;D' +
  'ominican Rep.|NA;Russia|EU;Bahamas|NA;Falkland Is.|SA;Norway|EU;Greenland|NA;Fr. S. Antarctic Lands|AN;Timor-L' +
  'este|AS;South Africa|AF;Lesotho|AF;Mexico|NA;Uruguay|SA;Brazil|SA;Bolivia|SA;Peru|SA;Colombia|SA;Panama|NA;Cos' +
  'ta Rica|NA;Nicaragua|NA;Honduras|NA;El Salvador|NA;Guatemala|NA;Belize|NA;Venezuela|SA;Guyana|SA;Suriname|SA;F' +
  'rance|EU;Ecuador|SA;Puerto Rico|NA;Jamaica|NA;Cuba|NA;Zimbabwe|AF;Botswana|AF;Namibia|AF;Senegal|AF;Mali|AF;Ma' +
  'uritania|AF;Benin|AF;Niger|AF;Nigeria|AF;Cameroon|AF;Togo|AF;Ghana|AF;Côte d\'Ivoire|AF;Guinea|AF;Guinea-Bissau' +
  '|AF;Liberia|AF;Sierra Leone|AF;Burkina Faso|AF;Central African Rep.|AF;Congo|AF;Gabon|AF;Eq. Guinea|AF;Zambia|' +
  'AF;Malawi|AF;Mozambique|AF;eSwatini|AF;Angola|AF;Burundi|AF;Israel|AS;Lebanon|AS;Madagascar|AF;Palestine|AS;Ga' +
  'mbia|AF;Tunisia|AF;Algeria|AF;Jordan|AS;United Arab Emirates|AS;Qatar|AS;Kuwait|AS;Iraq|AS;Oman|AS;Vanuatu|OC;' +
  'Cambodia|AS;Thailand|AS;Laos|AS;Myanmar|AS;Vietnam|AS;North Korea|AS;South Korea|AS;Mongolia|AS;India|AS;Bangl' +
  'adesh|AS;Bhutan|AS;Nepal|AS;Pakistan|AS;Afghanistan|AS;Tajikistan|AS;Kyrgyzstan|AS;Turkmenistan|AS;Iran|AS;Syr' +
  'ia|AS;Armenia|AS;Sweden|EU;Belarus|EU;Ukraine|EU;Poland|EU;Austria|EU;Hungary|EU;Moldova|EU;Romania|EU;Lithuan' +
  'ia|EU;Latvia|EU;Estonia|EU;Germany|EU;Bulgaria|EU;Greece|EU;Turkey|AS;Albania|EU;Croatia|EU;Switzerland|EU;Lux' +
  'embourg|EU;Belgium|EU;Netherlands|EU;Portugal|EU;Spain|EU;Ireland|EU;New Caledonia|OC;Solomon Is.|OC;New Zeala' +
  'nd|OC;Australia|OC;Sri Lanka|AS;China|AS;Taiwan|AS;Italy|EU;Denmark|EU;United Kingdom|EU;Iceland|EU;Azerbaijan' +
  '|AS;Georgia|AS;Philippines|AS;Malaysia|AS;Brunei|AS;Slovenia|EU;Finland|EU;Slovakia|EU;Czechia|EU;Eritrea|AF;J' +
  'apan|AS;Paraguay|SA;Yemen|AS;Saudi Arabia|AS;Antarctica|AN;N. Cyprus|EU;Cyprus|EU;Morocco|AF;Egypt|AF;Libya|AF' +
  ';Ethiopia|AF;Djibouti|AF;Somaliland|AF;Uganda|AF;Rwanda|AF;Bosnia and Herz.|EU;North Macedonia|EU;Serbia|EU;Mo' +
  'ntenegro|EU;Kosovo|EU;Trinidad and Tobago|NA;S. Sudan|AF';
/* Overrides: [country, class, provider, url, licence, label, note, action?]
 * class W/C/K/G, label S/H/L/M/N. Unlisted spine rows default
 * NO_DATA_GAP / UNKNOWN — never invented. */
type Ov = [string, string, string, string, string, string, string, string?];
const OV: Ov[] = [
  ['United States of America', 'W', 'State DOTs/511 (Caltrans, MDOT, UDOT, WSDOT…)', 'https://cwwp2.dot.ca.gov/documentation/cctv/cctv.htm', 'Per-agency terms; Caltrans Conditions of Use', 'S', 'Gateway+map legs many states; NYC/NY agreement-blocked, several states keyed/blocked (world-camera-registry US matrix). New: cameras.livetrafficcam metadata+liveness by state, official_url link-out.', 'cameras.california'],
  ['Canada', 'W', 'DriveBC / Ontario 511 / Toronto / Calgary / Québec 511', 'https://www.drivebc.ca/api/webcams/', 'OGL-BC / OGL-Ontario / Toronto open data; Calgary OGL v2.1; Québec CC BY 4.0 metadata', 'S', 'New: cameras.calgary stills + cameras.quebec metadata/link-out. AB/MB/NB/NL/YT free-key faded; SK/NS/PEI catalog-only portals, licence unverified.', 'cameras.drivebc'],
  ['United Kingdom', 'W', 'TfL JamCams (London)', 'https://tfl.gov.uk/info-for/open-data-users/', 'OGL v2.0 with TfL amendments', 'S', 'London wired on map. Scotland/Wales agreement-blocked; England National Highways DATEX/NTIS registration faded.'],
  ['Finland', 'W', 'Fintraffic Digitraffic weathercams', 'https://www.digitraffic.fi/en/road-traffic/', 'CC BY 4.0', 'S', 'Gateway stills ~10 min, dated.', 'cameras.finland'],
  ['Spain', 'W', 'DGT (excl. Catalonia/Basque)', 'https://nap.dgt.es/en/organization/dgt?organization=dgt', 'CC BY (NAP listing)', 'S', 'Gateway DATEX stills. Catalonia SCT publishes separately (gencat open licence/CC0, cameres feed) — catalog, schema probe owed before wiring.', 'cameras.spain'],
  ['New Zealand', 'W', 'NZTA Waka Kotahi', 'https://nzta.govt.nz/about-us/our-data-and-official-information/use-our-data/about-the-apis', 'NZTA API terms — re-read before republication', 'S', 'Map stills wired; licence review owed.'],
  ['Iceland', 'W', 'Vegagerðin (IRCA)', 'https://www.vegagerdin.is/', 'CC BY 4.0 reported — licence-confirm owed (Lane B)', 'S', 'Lane B iceland.webcams Dec 29; not rebuilt here.', 'iceland.webcams'],
  ['Taiwan', 'W', 'MOTC Freeway Bureau', 'https://data.gov.tw/', 'Open Government Data License Taiwan v1.0', 'L', 'New cameras.taiwan: catalogue metadata + MJPEG link-out only, stream never embedded as still.', 'cameras.taiwan'],
  ['Norway', 'W', 'Statens vegvesen OGC API Features CCTV', 'https://ogckart-sn1.atlas.vegvesen.no/ogc/features/v1/collections/datex_3_1:CctvSimple_v2/items', 'NLOD 2.0', 'S', 'Promoted faded->wired keyless CONFIGURED_UNTESTED Dec 29 2026 (cameras.norway); dated probe must confirm no-auth public access, 401/403 = revert faded. Stills only.', 'cameras.norway'],
  ['Sweden', 'K', 'Trafikverket', 'https://api.trafikinfo.trafikverket.se/', 'CC0 1.0', 'S', 'Free key owner-tap queue.'],
  ['Austria', 'K', 'ASFINAG', 'https://contentportal.asfinag.at/about', 'CC BY 4.0 + ASFINAG supplementary terms', 'S', 'Free account; confirm webcam package terms before embedding.'],
  ['Denmark', 'K', 'Vejdirektoratet NAP (Dataudveksleren)', 'https://nap.vd.dk', 'CC BY 4.0 traffic reports; camera distribution credentialed', 'S', 'No public webcam layer on trafikkort; NAP service account owner-tap queue.'],
  ['Estonia', 'K', 'Transpordiamet Tark Tee', 'https://andmed.eesti.ee/api/datasets/slug/teekaamerate-pildid', 'CC BY 4.0 (dataset metadata)', 'S', 'DATEX distribution needs registration + approved API key; owner-tap queue.'],
  ['Czechia', 'K', 'ŘSD / NDIC mobilitydata', 'https://mobilitydata.rsd.cz', 'Contract, free of charge (some CC BY 4.0)', 'S', 'Registration/subscription owner-tap queue; camera dataset confirm owed.'],
  ['Poland', 'K', 'GDDKiA Krajowy Punkt Dostępowy', 'https://kpd.gddkia.gov.pl/index.php/en/homepage/', 'NAP terms UNVERIFIED', 'S', 'DATEX registration required; owner-tap queue.'],
  ['Slovenia', 'K', 'DARS / NCUP promet.si NAP', 'https://www.promet.si/en/plugins-for-developers', 'CC BY-SA 4.0 reported', 'S', 'NAP login reported; owner-tap queue, verify before wiring.'],
  ['South Korea', 'K', 'MOLIT / ITS open API', 'https://www.data.go.kr/data/15040466/openapi.do', 'Public Nuri Type 1 (attribution)', 'H', 'Free service key owner-tap queue; HLS only if official record supplies it.'],
  ['Australia', 'K', 'Transport for NSW / QLDTraffic', 'https://opendata.transport.nsw.gov.au/data/dataset/?tags=live+traffic', 'CC BY 4.0', 'S', 'NSW key stored, dated probe owed (cameras.nsw existing); QLD register-by-email; VIC key; WA public cameras decommissioned reported; SA/NT/ACT none verified.', 'cameras.nsw'],
  ['Ireland', 'C', 'Transport Infrastructure Ireland', 'https://data.tii.ie/', 'CC BY 4.0 datasets', 'L', 'Traffic map cameras exist; documented camera API not verified (undocumented map GraphQL not wired — reachable is not licensed).'],
  ['Croatia', 'K', 'HAK / Hrvatske ceste via NPT', 'https://www.promet-info.hr/en/datasets', 'HC Open Licence; HAK free licence', 'S', 'Reclassified catalog->faded Dec 29 2026: datasets state basic+bearer auth; owner-tap queue, never keyless.'],
  ['Luxembourg', 'C', 'CITA Administration des ponts et chaussées', 'https://data.public.lu/en/datasets/cita-cameras-autoroute/', 'CC0 camera locations; pictures © CITA linked only', 'M', 'Location catalogue CC0; image reuse not licensed — link out.'],
  ['France', 'C', 'Bison Futé / DIR', 'https://www.data.gouv.fr/fr/datasets/evenements-routiers-sur-le-reseau-routier-national-non-concede/', 'Licence Ouverte 2.0 (events/flow)', 'L', 'Open DATEX events/flow verified; no open camera-image dataset verified. Toll concessionaires separate.'],
  ['Germany', 'C', 'Autobahn GmbH des Bundes', 'https://autobahn.api.bund.dev/', 'Licence not stated — do not republish', 'N', 'Keyless API answers, webcam lists EMPTY_UPSTREAM on roads probed; empty is not zero forever.'],
  ['Belgium', 'C', 'Vlaams Verkeerscentrum / Brussels Mobility / SPW PEREX', 'https://www.verkeerscentrum.be/uitwisseling/datex2full', 'Modellicentie Gratis Hergebruik v1.0 (roadworks DATEX)', 'L', 'DATEX events open; no clean keyless camera-image endpoint verified.'],
  ['Italy', 'C', 'ANAS / ASPI Autostrade', 'https://www.stradeanas.it/anas_vai/getevents?single_data=EVENTI_ALL', 'Terms UNVERIFIED', 'L', 'Events JSON reachable; camera licence/API not verified — link-out only, never scrape.'],
  ['Greece', 'C', 'Hellenic NAP (nap.gov.gr)', 'https://nap.gov.gr/', 'Per-dataset, accredited providers', 'L', 'ITS datasets via NAP; public camera dataset not verified.'],
  ['Switzerland', 'C', 'FEDRO/ASTRA', 'https://www.astra.admin.ch/astra/de/home/dokumentation/daten-informationsprodukte/verkehrsdaten.html', 'opendata.swiss open use (traffic data)', 'L', 'Traffic data platform; public camera-image feed not verified.'],
  ['Slovakia', 'C', 'Slovenská správa ciest (zjazdnost.sk)', 'https://www.zjazdnost.sk', 'UNVERIFIED', 'L', 'Official road-condition portal; camera API/licence probe owed.'],
  ['Bulgaria', 'C', 'Road Infrastructure Agency (datasheet.api.bg)', 'https://datasheet.api.bg', 'UNVERIFIED', 'L', 'DATEX events no registration reported; camera dataset not verified.'],
  ['Lithuania', 'C', 'Lietuvos automobilių kelių direkcija (eismoinfo.lt)', 'https://eismoinfo.lt', 'UNVERIFIED', 'L', 'Public camera map; backend undocumented + image Referer-gated reported — not wired.'],
  ['Japan', 'C', 'JARTIC / NEXCO', 'https://www.jartic.or.jp/', 'No unified official camera API verified', 'L', 'Fragmented/session-gated; link-out only, never scrape iHighway/NEXCO.'],
  ['South Africa', 'C', 'SANRAL i-TRAFFIC', 'https://www.i-traffic.co.za/faq', 'No open camera API; recorded footage POPIA-restricted', 'L', 'Link-out only; recorded CCTV blocked.'],
  ['Netherlands', 'G', 'NDW (Nationaal Dataportaal Wegverkeer)', 'https://opendata.ndw.nu/', 'CC0 1.0 data; images excepted', 'N', 'Keyless DATEX loops/events verified — no camera images published. Camera GAP.'],
  ['Portugal', 'G', 'Via Verde / Brisa concessionaires', 'UNKNOWN', 'UNVERIFIED', 'N', 'Motorway cameras concessionaire-held; national open camera dataset not verified.'],
  ['Hungary', 'G', 'Magyar Közút / utinform', 'UNKNOWN', 'UNVERIFIED', 'N', 'Public portal reported; camera API/licence not verified.'],
  ['Latvia', 'G', 'Latvijas Valsts ceļi (lvceli.lv)', 'https://lvceli.lv', 'UNVERIFIED', 'N', 'No discoverable keyless camera API verified.'],
  ['Indonesia', 'G', 'Jasa Marga / Bina Marga / Dishub ATCS', 'UNKNOWN', 'UNVERIFIED', 'N', 'City/toll cameras published in apps/portals; national open licence/API not verified, some geofenced.'],
  ['Malaysia', 'G', 'LLM / PLUS', 'UNKNOWN', 'UNVERIFIED', 'N', 'No official open camera API verified.'],
  ['Thailand', 'G', 'EXAT / Department of Highways', 'UNKNOWN', 'UNVERIFIED', 'N', 'No official open camera API verified.'],
  ['Philippines', 'G', 'MMDA', 'UNKNOWN', 'UNVERIFIED', 'N', 'No official open camera API verified.'],
  ['India', 'G', 'NHAI ATMS/VIDES', 'UNKNOWN', 'Enforcement system, no public catalog', 'N', 'Highway cameras are enforcement/ANPR — excluded on purpose.'],
  ['China', 'G', 'UNKNOWN', 'UNKNOWN', 'UNVERIFIED', 'N', 'No official open camera API verified.'],
  ['United Arab Emirates', 'G', 'Dubai RTA iTraffic', 'UNKNOWN', 'UNVERIFIED', 'N', 'ITS cameras exist; public open camera feed not verified.'],
  ['Qatar', 'G', 'Ashghal / MOI Traffic', 'UNKNOWN', 'Enforcement-heavy, no public catalog verified', 'N', 'Enforcement cameras excluded; monitoring feed not verified open.'],
  ['Saudi Arabia', 'G', 'UNKNOWN', 'UNKNOWN', 'UNVERIFIED', 'N', 'No official open camera API verified.'],
  ['Israel', 'G', 'Netivei Israel', 'UNKNOWN', 'UNVERIFIED', 'N', 'No clean keyless camera endpoint verified.'],
  ['Turkey', 'G', 'KGM (unverified)', 'UNKNOWN', 'UNVERIFIED', 'N', 'No official open camera API verified.'],
  ['Brazil', 'G', 'DNIT', 'https://www.gov.br/dnit/', 'No official free camera API verified', 'N', 'Do not scrape concessionaire pages.'],
  ['Chile', 'G', 'MOP concessionaires (Autopistas Urbanas etc.)', 'UNKNOWN', 'UNVERIFIED', 'N', 'Santiago cameras concessionaire portals; national open licence not verified.'],
  ['Colombia', 'G', 'INVIAS', 'UNKNOWN', 'Highway safety/enforcement system', 'N', 'ANPR/enforcement excluded; public feed not verified.'],
  ['Mexico', 'G', 'SICT / CAPUFE (unverified)', 'UNKNOWN', 'UNVERIFIED', 'N', 'No official open camera API verified.'],
  ['Peru', 'G', 'Sutran / Provías (unverified)', 'UNKNOWN', 'Enforcement framing', 'N', 'No public open camera catalog verified.'],
  ['Argentina', 'G', 'Vialidad Nacional (unverified)', 'UNKNOWN', 'UNVERIFIED', 'N', 'No clean keyless camera endpoint verified.'],
  ['Kenya', 'G', 'NTSA', 'https://ntsa.go.ke/services/our-services', 'Enforcement systems, no public catalog', 'N', 'Enforcement cameras excluded on purpose.'],
  ['Russia', 'G', 'UNKNOWN', 'UNKNOWN', 'UNVERIFIED', 'N', 'No official open camera API verified.'],
  ['Cyprus', 'G', 'Traffic4Cyprus NAP', 'https://traffic4cyprus.org.cy', 'CC BY 4.0 road events reported', 'N', 'Events verified by third parties; camera dataset not verified.'],
  ['Colombia', 'W', 'Alcaldía de Medellín SIMM via datos.gov.co', 'https://www.datos.gov.co/Transporte/C%C3%A1maras-cctv-movilidad-simm/6ic8-r398', 'Open licence Ley 1712 de 2014', 'M', 'New cameras.medellin location metadata CONFIGURED_UNTESTED Dec 29 2026, schema probe owed; stills link-out, enforcement excluded.', 'cameras.medellin'],
  ['Brazil', 'C', 'COR-Rio / CET-SP', 'https://cor.rio/', 'UNVERIFIED', 'L', 'Catalog Dec 29 2026: app/portal viewing only, no keyless API/licence; link out.'],
  ['Chile', 'C', 'UOCT / MTT', 'https://www.subtrans.gob.cl/', 'Agreement-restricted TV use', 'L', 'Catalog Dec 29 2026: CCTV shared under MTT-ANATEL TV agreement; no public API.'],
  ['Uruguay', 'C', 'Montevideo CGM / MTOP', 'https://montevideo.gub.uy/tipo/area-tematica/movilidad/gestion-de-la-movilidad/camaras-de-monitoreo-del-transito', 'UNVERIFIED, recordings by request', 'M', 'Catalog Dec 29 2026: 239 cameras listed, no live public images/API.'],
  ['Puerto Rico', 'C', 'ACT / DTOP ITS', 'https://its.act.pr.gov/es/TrafficControlSystem.aspx', 'UNVERIFIED', 'L', 'Catalog Dec 29 2026: reachable stills not hotlinked, reachable is not licensed.'],
  ['Morocco', 'C', 'ADM Trafic', 'https://admtrafic.ma', 'UNVERIFIED', 'L', 'Catalog Dec 29 2026: toll-plaza webcams per app listing; confirm web access + terms before embed.'],
  ['Indonesia', 'C', 'BPJT / Bina Marga / Travoy', 'https://bpjt.pu.go.id/cctv/cctv_inframe', 'UNVERIFIED', 'L', 'Catalog Dec 29 2026: official toll CCTV pages, link-out only.'],
  ['Israel', 'C', 'Netivei Israel', 'https://www.iroads.co.il', 'UNVERIFIED', 'L', 'Catalog Dec 29 2026: public viewing reported 2021, current terms owed.'],
  ['Malaysia', 'C', 'LLM / PLUS', 'https://www.plus.com.my/', 'UNVERIFIED', 'L', 'Catalog Dec 29 2026: live feeds on llm.gov.my/apps, no open feed.'],
  ['Thailand', 'C', 'Department of Highways / EXAT', 'https://www.doh.go.th', 'UNVERIFIED', 'L', 'Catalog Dec 29 2026: public CCTV pages, no documented API/licence.'],
  ['Vietnam', 'C', 'HCMC Traffic Management Centre', 'https://giaothong.hochiminhcity.gov.vn', 'UNVERIFIED', 'L', 'Catalog Dec 29 2026: portal stills, licence/API unverified.'],
  ['Hungary', 'C', 'Magyar Közút / Útinform', 'https://utinform.hu/en', 'UNVERIFIED stills', 'L', 'Catalog Dec 29 2026: portal stills link-out until image terms confirmed.'],
  ['Moldova', 'C', 'Border Police', 'https://border.gov.md/camere-web', 'UNVERIFIED', 'L', 'Catalog Dec 29 2026: border webcams link-out.'],
  ['Bosnia and Herz.', 'C', 'BIHAMK', 'https://bihamk.ba/spi/kamere', 'UNVERIFIED', 'L', 'Catalog Dec 29 2026: road/border cameras link-out.'],
  ['Serbia', 'C', 'AMSS', 'https://www.amss.org.rs/na-putu/stanje-na-putu/strana/kamere', 'UNVERIFIED', 'L', 'Catalog Dec 29 2026: public camera page link-out.'],
  ['Montenegro', 'C', 'Monteput / MUP', 'https://monteput.me/live-stream/', 'UNVERIFIED', 'L', 'Catalog Dec 29 2026: motorway/border cameras link-out, never live video claim.'],
];
const CLS: Record<string, WorldCamClass> = {
  W: 'WIRED_KEYLESS', C: 'CATALOG_OFFICIAL_LINK',
  K: 'KEYED_OR_AGREEMENT_FADED', G: 'NO_DATA_GAP',
};
const LAB: Record<string, WorldCamLabel> = {
  S: 'NEAR-LIVE_STILL', H: 'HLS_LINK', L: 'LINK_OUT', M: 'LOCATION_ONLY', N: 'NONE',
};
const ovMap = new Map(OV.map((o) => [o[0], o]));
export const WORLD_CAM_SPINE_COUNT = 177;
export const WORLD_CAM_ROWS: WorldCamRow[] = [
  ...SPINE.split(';').map((e) => {
    const [country, region] = e.split('|');
    const o = ovMap.get(country);
    if (!o) return { country, region: region as WorldCamRegion,
      cls: 'NO_DATA_GAP' as WorldCamClass, provider: 'UNKNOWN', url: 'UNKNOWN',
      licence: 'UNVERIFIED — no source checked yet', label: 'NONE' as WorldCamLabel,
      note: 'Owed: find national DOT/511/highway authority source or confirm none public.',
      action: null, supplemental: false };
    return { country, region: region as WorldCamRegion, cls: CLS[o[1]],
      provider: o[2], url: o[3], licence: o[4], label: LAB[o[5]], note: o[6],
      action: o[7] ?? null, supplemental: false };
  }),
  { country: 'Hong Kong', region: 'AS', cls: 'WIRED_KEYLESS',
    provider: 'Transport Department via DATA.GOV.HK',
    url: 'https://data.gov.hk/en-data/dataset/hk-td-tis_2-traffic-snapshot-images',
    licence: 'DATA.GOV.HK terms, reuse with credit', label: 'NEAR-LIVE_STILL',
    note: 'Supplemental (not in 177 spine). Gateway 2-min snapshots, dated-tested Dec 27.',
    action: 'cameras.hongkong', supplemental: true },
  { country: 'Singapore', region: 'AS', cls: 'WIRED_KEYLESS',
    provider: 'LTA via data.gov.sg',
    url: 'https://data.gov.sg/datasets/d_6cdb6b405b25aaaacbaf7689bcc6fae0/view',
    licence: 'Singapore Open Data Licence v1.0', label: 'NEAR-LIVE_STILL',
    note: 'Supplemental (not in 177 spine). New cameras.singapore keyless stills; DataMall fuller set is free-key faded.',
    action: 'cameras.singapore', supplemental: true },
];
export function worldCamCounts() {
  const byClass: Record<string, number> = {};
  const byRegion: Record<string, { total: number; byClass: Record<string, number> }> = {};
  for (const r of WORLD_CAM_ROWS) {
    byClass[r.cls] = (byClass[r.cls] ?? 0) + 1;
    const g = byRegion[r.region] ??= { total: 0, byClass: {} };
    g.total++; g.byClass[r.cls] = (g.byClass[r.cls] ?? 0) + 1;
  }
  return { total: WORLD_CAM_ROWS.length,
    spine: WORLD_CAM_ROWS.filter((r) => !r.supplemental).length,
    supplemental: WORLD_CAM_ROWS.filter((r) => r.supplemental).length,
    byClass, byRegion,
    gapCountries: WORLD_CAM_ROWS.filter((r) => r.cls === 'NO_DATA_GAP').map((r) => r.country),
    fadedCountries: WORLD_CAM_ROWS.filter((r) => r.cls === 'KEYED_OR_AGREEMENT_FADED').map((r) => r.country),
  };
}
export const worldCamSlug = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/* Picker integration (town-cameras hierarchy): country id =
 * slug(country) matching town picker country slug; state/town
 * come from TownPlace, camera rows attach at country level. */
export const worldCamPickerId = (country: string) => `worldcam:${worldCamSlug(country)}`;
export interface WorldCamPin {
  id: string; lat: number; lon: number; title: string;
  country: string; region: WorldCamRegion; cls: WorldCamClass;
  label: WorldCamLabel; imageUrl: string | null;
  officialUrl: string | null; attribution: string; licence: string;
}
export function worldCamPin(row: WorldCamRow, cam: {
  id: string; title: string; lat: number; lon: number;
  imageUrl?: string | null; officialUrl?: string | null; attribution?: string;
}): WorldCamPin {
  return { id: `${worldCamPickerId(row.country)}:${cam.id}`, lat: cam.lat, lon: cam.lon,
    title: cam.title, country: row.country, region: row.region, cls: row.cls,
    label: row.label, imageUrl: cam.imageUrl ?? null,
    officialUrl: cam.officialUrl ?? (row.url !== 'UNKNOWN' ? row.url : null),
    attribution: cam.attribution ?? row.provider, licence: row.licence };
}
export function worldCamProblems(): string[] {
  const p: string[] = [];
  const seen = new Set<string>();
  for (const r of WORLD_CAM_ROWS) {
    if (seen.has(r.country)) p.push(`duplicate ${r.country}`);
    seen.add(r.country);
    if (!WORLD_CAM_REGION_NAMES[r.region]) p.push(`bad region ${r.country}`);
    if (r.cls === 'WIRED_KEYLESS' && (r.provider === 'UNKNOWN' || r.url === 'UNKNOWN'))
      p.push(`wired without provider/url ${r.country}`);
    if (r.cls === 'CATALOG_OFFICIAL_LINK' && r.url === 'UNKNOWN')
      p.push(`catalog without url ${r.country}`);
    if (r.cls === 'KEYED_OR_AGREEMENT_FADED' && !/queue|stored|registration|account|key/i.test(r.note))
      p.push(`faded without queue reason ${r.country}`);
    if (r.label === 'NEAR-LIVE_STILL' && r.cls === 'NO_DATA_GAP')
      p.push(`gap labelled still ${r.country}`);
    if (r.action && !(EXISTING_CAMERA_ACTIONS as readonly string[]).includes(r.action)
      && !(WORLDCAMS_NEW_ACTIONS as readonly string[]).includes(r.action))
      p.push(`unknown action ${r.action}`);
  }
  const c = worldCamCounts();
  if (c.spine !== WORLD_CAM_SPINE_COUNT) p.push(`spine ${c.spine} != 177`);
  const classSum = Object.values(c.byClass).reduce((a, b) => a + b, 0);
  if (classSum !== c.total) p.push('class parts do not sum to total');
  const regionSum = Object.values(c.byRegion).reduce((a, g) => a + g.total, 0);
  if (regionSum !== c.total) p.push('region parts do not sum to total');
  for (const a of WORLDCAMS_NEW_ACTIONS)
    if ((EXISTING_CAMERA_ACTIONS as readonly string[]).includes(a))
      p.push(`new action duplicates existing ${a}`);
  return p;
}
export const WORLDCAMS_CAN_EXECUTE = false as const;
