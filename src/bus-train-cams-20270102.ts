/* Lane J scaleup (2027-01-02): bus + train camera / position
 * source catalog, NYC + worldwide transit.
 * Owner ask: "All buses cams and train cams".
 *
 * HONEST ANSWER FIRST: there is no lawful public feed of onboard
 * bus/train cameras or station security cameras, in NYC or
 * anywhere else. Those are restricted security systems; every
 * such row below is BLOCKED_EXCLUDED with link:null and can
 * never be fetched, embedded, scraped, or "found" by a bot.
 * What lawfully exists for the public is three other things,
 * and this catalog keeps them strictly separate:
 *   1. Public-facing station / railfan / landmark webcams
 *      (link-out catalog; embed only where licence allows).
 *   2. Agency vehicle-position / arrival feeds (GTFS-RT etc).
 *      A position feed is NOT a camera, and a predicted arrival
 *      is NOT an observed position. Labels below enforce that.
 *   3. Street/traffic cameras that happen to show buses/trains
 *      (agency traffic cams; NYC rows follow repo state).
 *
 * REPO-FIRST (nothing rebuilt, nothing upgraded):
 * - MTA subway GTFS-RT: gateway mta.gtfsRt wired keyless,
 *   bytes measured only, PREDICTED arrivals, never positions
 *   (lane B transit-decode-20270102). Row = wired/predicted.
 * - MBTA / BART GTFS-RT: gateway legs configured, dated
 *   preview probe owed (401 wall); BART predicted-only
 *   permanently, MBTA observed-candidate paint BLOCKED.
 * - Swiss stationboard: wired in src/live-data-tier14.ts.
 * - EarthCam: repo state is LINK_OUT catalog, embed needs
 *   paid licence + owner ruling (tap queue). Never embed.
 * - NYCDOT / 511NY cameras: repo state faded (agreement /
 *   approval owed). Not re-derived here.
 * This lane fetched NOTHING: no scraping, no keys, no signup.
 * Catalog rows are DISCOVERED/KNOWN_PUBLIC, not verified live;
 * a catalog row proves nothing about this minute. Counts are
 * rows in THIS catalog, never world totals — "all" buses/trains
 * worldwide is a gap, named as gap rows, not a claim.
 */

export const BUS_TRAIN_CAMS_DATE = '2027-01-02' as const;
export const BUS_TRAIN_CAMS_CAN_EXECUTE = false as const;

export type CamBucket = 'wired' | 'catalog' | 'faded' | 'gap' | 'blocked';
export type CamKind =
  | 'station-webcam'        // public-facing camera at/near a station
  | 'railfan-webcam'        // volunteer/host rail lineside camera
  | 'street-traffic-cam'    // traffic cam that may show buses/trains
  | 'vehicle-position-feed' // GPS/GTFS-RT positions or arrivals (NOT a camera)
  | 'restricted-security';  // onboard/platform/depot security: excluded

/* Truth label for position/arrival feeds. Cameras are
 * CAMERA_PUBLIC_LINK_OUT (unmeasured until the player shows);
 * nothing in this catalog is LIVE. */
export type FeedTruth =
  | 'PREDICTED_ARRIVAL'     // trip-update prediction, not a position
  | 'OBSERVED_CANDIDATE'    // agency GPS position, paint gated by probe
  | 'SCHEDULED'             // timetable only
  | 'CAMERA_PUBLIC_LINK_OUT'
  | 'NONE_BLOCKED'
  | 'NONE_GAP';

export interface BusTrainCamRow {
  id: string;
  label: string;
  scope: 'NYC' | 'US' | 'WORLD';
  mode: 'bus' | 'train' | 'both';
  kind: CamKind;
  bucket: CamBucket;
  truth: FeedTruth;
  /** Official/public homepage only; null for gap + blocked. */
  link: string | null;
  licence: string;          // 'UNKNOWN' unless repo/official states it
  access: 'keyless' | 'key-required' | 'paid-licence' | 'approval' | 'none';
  canEmbed: boolean;        // false unless licence clearly allows
  canPaintObserved: boolean;
  isLive: false;            // catalog never claims live
  turnsOn: string;          // what would change this row's bucket
  note: string;
}

type RowIn = Omit<BusTrainCamRow, 'isLive' | 'canEmbed' | 'canPaintObserved'> &
  Partial<Pick<BusTrainCamRow, 'canEmbed' | 'canPaintObserved'>>;
const row = (r: RowIn): BusTrainCamRow => ({
  canEmbed: false, canPaintObserved: false, ...r, isLive: false,
});

export const BUS_TRAIN_CAM_ROWS: readonly BusTrainCamRow[] = [
  /* ---------- NYC: wired / position feeds ---------- */
  row({ id: 'mta-subway-gtfsrt', label: 'MTA subway GTFS-RT arrivals', scope: 'NYC',
    mode: 'train', kind: 'vehicle-position-feed', bucket: 'wired',
    truth: 'PREDICTED_ARRIVAL', link: 'https://www.mta.info/developers',
    licence: 'MTA developer terms', access: 'keyless',
    turnsOn: 'Already wired at gateway (bytes only); decode+join is lane B work.',
    note: 'Gateway mta.gtfsRt wired keyless, bytes measured only. Predicted arrivals, NEVER train positions, not a camera.' }),
  row({ id: 'mta-bus-time', label: 'MTA Bus Time (bus GPS + arrivals)', scope: 'NYC',
    mode: 'bus', kind: 'vehicle-position-feed', bucket: 'faded',
    truth: 'OBSERVED_CANDIDATE', link: 'https://bustime.mta.info/',
    licence: 'MTA developer terms', access: 'key-required',
    turnsOn: 'Owner tap: free MTA Bus Time API key into secure box, then wire + dated TEST LIVE.',
    note: 'Real bus GPS exists behind a free key. Faded/inert until key; not a camera. No key fetched by this lane.' }),
  row({ id: 'mta-lirr-mnr-gtfsrt', label: 'LIRR / Metro-North GTFS-RT', scope: 'NYC',
    mode: 'train', kind: 'vehicle-position-feed', bucket: 'catalog',
    truth: 'PREDICTED_ARRIVAL', link: 'https://www.mta.info/developers',
    licence: 'MTA developer terms', access: 'keyless',
    turnsOn: 'Wire a gateway leg + dated probe; label predicted only.',
    note: 'Commuter-rail trip updates catalogued, not wired here. Predicted, not positions, not cameras.' }),

  /* ---------- NYC: public cameras (link-out) ---------- */
  row({ id: 'earthcam-nyc-rail', label: 'EarthCam NYC station/landmark cams', scope: 'NYC',
    mode: 'both', kind: 'station-webcam', bucket: 'catalog',
    truth: 'CAMERA_PUBLIC_LINK_OUT', link: 'https://www.earthcam.com/',
    licence: 'UNKNOWN — embed needs paid licence (repo)', access: 'paid-licence',
    turnsOn: 'Link-out only; embed needs EarthCam licence + owner ruling (tap queue).',
    note: 'Public tourist/landmark views near transit (e.g. Times Square). Not MTA cameras; never embed-as-ours.' }),
  row({ id: 'nycdot-traffic-cams', label: 'NYC DOT traffic cameras', scope: 'NYC',
    mode: 'bus', kind: 'street-traffic-cam', bucket: 'faded',
    truth: 'CAMERA_PUBLIC_LINK_OUT', link: 'https://www.nyc.gov/html/dot/html/motorist/traffic-cams.shtml',
    licence: 'UNKNOWN — agreement owed (repo)', access: 'approval',
    turnsOn: 'NYCDOT data agreement landing (repo faded state).',
    note: 'Street views that show buses in traffic. Faded/inert per repo; link-out for the owner only.' }),
  row({ id: '511ny-cams', label: '511NY traffic cameras', scope: 'NYC',
    mode: 'both', kind: 'street-traffic-cam', bucket: 'faded',
    truth: 'CAMERA_PUBLIC_LINK_OUT', link: 'https://www.511ny.org/',
    licence: 'UNKNOWN — approval owed (repo)', access: 'approval',
    turnsOn: '511NY developer approval landing (repo faded state).',
    note: 'Highway/bridge cams; trains/buses incidental. Blocked-approval in repo gap rows.' }),

  /* ---------- NYC: blocked restricted ---------- */
  row({ id: 'blocked-mta-onboard-bus', label: 'MTA onboard bus cameras', scope: 'NYC',
    mode: 'bus', kind: 'restricted-security', bucket: 'blocked',
    truth: 'NONE_BLOCKED', link: null, licence: 'restricted — no public licence',
    access: 'none', turnsOn: 'Never. Restricted security system; no lawful public route exists.',
    note: 'EXCLUDED. Interior/exterior bus security cams are not public. No fetch, no scrape, no workaround.' }),
  row({ id: 'blocked-mta-onboard-train', label: 'MTA onboard subway/train cameras', scope: 'NYC',
    mode: 'train', kind: 'restricted-security', bucket: 'blocked',
    truth: 'NONE_BLOCKED', link: null, licence: 'restricted — no public licence',
    access: 'none', turnsOn: 'Never. Restricted security system; no lawful public route exists.',
    note: 'EXCLUDED. Car cameras where fitted are security-only, not a public feed.' }),
  row({ id: 'blocked-mta-station-security', label: 'MTA station/platform security cameras', scope: 'NYC',
    mode: 'train', kind: 'restricted-security', bucket: 'blocked',
    truth: 'NONE_BLOCKED', link: null, licence: 'restricted — no public licence',
    access: 'none', turnsOn: 'Never. Restricted security system; no lawful public route exists.',
    note: 'EXCLUDED. Platform CCTV is for safety/security staff, never a public stream.' }),
  row({ id: 'blocked-path-njt-security', label: 'PATH / NJ Transit onboard + station security cams', scope: 'NYC',
    mode: 'both', kind: 'restricted-security', bucket: 'blocked',
    truth: 'NONE_BLOCKED', link: null, licence: 'restricted — no public licence',
    access: 'none', turnsOn: 'Never. Restricted security system; no lawful public route exists.',
    note: 'EXCLUDED. Same law as MTA rows; their public product is arrivals/positions, not video.' }),
  row({ id: 'gap-nyc-subway-platform-public-cam', label: 'NYC subway platform public webcam', scope: 'NYC',
    mode: 'train', kind: 'station-webcam', bucket: 'gap',
    truth: 'NONE_GAP', link: null, licence: 'UNKNOWN — no source recorded',
    access: 'none', turnsOn: 'An official MTA public platform cam with recorded licence (none known).',
    note: 'GAP: no lawful public platform camera catalogued. Security cams above do not fill this.' }),

  /* ---------- US: position feeds + railfan/station cams ---------- */
  row({ id: 'mbta-gtfsrt', label: 'MBTA GTFS-RT (Boston bus + train)', scope: 'US',
    mode: 'both', kind: 'vehicle-position-feed', bucket: 'faded',
    truth: 'OBSERVED_CANDIDATE', link: 'https://www.mbta.com/developers',
    licence: 'MBTA developer terms', access: 'keyless',
    turnsOn: 'Dated gateway Deploy Preview probe past the 401 wall, then paint decision.',
    note: 'Gateway leg configured, decode fixture-verified, paint BLOCKED. Observed candidate only, never live-claimed.' }),
  row({ id: 'bart-gtfsrt', label: 'BART GTFS-RT arrivals (Bay Area)', scope: 'US',
    mode: 'train', kind: 'vehicle-position-feed', bucket: 'faded',
    truth: 'PREDICTED_ARRIVAL', link: 'https://www.bart.gov/schedules/developers',
    licence: 'BART developer terms', access: 'keyless',
    turnsOn: 'Dated gateway probe; observed paint can never turn on (no positions feed).',
    note: 'Predicted-only permanently: BART publishes no vehicle-positions feed. Not a camera.' }),
  row({ id: 'cta-bus-train-tracker', label: 'CTA Bus Tracker + Train Tracker (Chicago)', scope: 'US',
    mode: 'both', kind: 'vehicle-position-feed', bucket: 'faded',
    truth: 'OBSERVED_CANDIDATE', link: 'https://www.transitchicago.com/developers/',
    licence: 'CTA developer terms', access: 'key-required',
    turnsOn: 'Owner tap: free CTA API keys into secure box, then wire + dated TEST LIVE.',
    note: 'Real GPS positions behind free keys. Faded/inert; positions are not cameras.' }),
  row({ id: 'amtrak-track-your-train', label: 'Amtrak Track Your Train (positions map)', scope: 'US',
    mode: 'train', kind: 'vehicle-position-feed', bucket: 'catalog',
    truth: 'OBSERVED_CANDIDATE', link: 'https://www.amtrak.com/track-your-train.html',
    licence: 'UNKNOWN — no public API licence recorded', access: 'none',
    turnsOn: 'An official Amtrak public API/licence; until then link-out only, no scraping.',
    note: 'Public map on Amtrak site. Catalog link-out; scraping it is OFF until owner ruling.' }),
  row({ id: 'virtual-railfan', label: 'Virtual Railfan station/trackside cams', scope: 'US',
    mode: 'train', kind: 'railfan-webcam', bucket: 'catalog',
    truth: 'CAMERA_PUBLIC_LINK_OUT', link: 'https://www.virtualrailfan.com/',
    licence: 'UNKNOWN — host/YouTube terms, no embed licence recorded', access: 'none',
    turnsOn: 'Link-out only; embed needs host permission.',
    note: 'Volunteer-hosted public rail cams at stations/junctions, mostly US. Watch there; not ours to rebroadcast.' }),
  row({ id: 'railstream', label: 'RailStream trackside cams', scope: 'US',
    mode: 'train', kind: 'railfan-webcam', bucket: 'catalog',
    truth: 'CAMERA_PUBLIC_LINK_OUT', link: 'https://railstream.net/',
    licence: 'UNKNOWN — host terms, no embed licence recorded', access: 'none',
    turnsOn: 'Link-out only; embed needs host permission.',
    note: 'Public railfan streams. Catalog only, unmeasured until the player shows.' }),
  row({ id: 'earthcam-rail-us', label: 'EarthCam rail/station cams (US)', scope: 'US',
    mode: 'train', kind: 'station-webcam', bucket: 'catalog',
    truth: 'CAMERA_PUBLIC_LINK_OUT', link: 'https://www.earthcam.com/',
    licence: 'UNKNOWN — embed needs paid licence (repo)', access: 'paid-licence',
    turnsOn: 'Link-out only; embed needs EarthCam licence + owner ruling.',
    note: 'Same EarthCam law as NYC row: catalog link-out, never embed-as-ours.' }),
  row({ id: 'blocked-us-onboard-schoolbus', label: 'US onboard bus/train + school-bus cameras', scope: 'US',
    mode: 'both', kind: 'restricted-security', bucket: 'blocked',
    truth: 'NONE_BLOCKED', link: null, licence: 'restricted — no public licence',
    access: 'none', turnsOn: 'Never. Restricted security system; no lawful public route exists.',
    note: 'EXCLUDED nationwide: transit + school-bus interior cams are security/evidence systems, often involving minors.' }),
  row({ id: 'gap-us-small-city-bus', label: 'Small-city / rural US bus cams + positions', scope: 'US',
    mode: 'bus', kind: 'vehicle-position-feed', bucket: 'gap',
    truth: 'NONE_GAP', link: null, licence: 'UNKNOWN — per-agency, mostly none published',
    access: 'none', turnsOn: 'Per-agency GTFS-RT discovery via Mobility Database; many publish schedule only.',
    note: 'GAP: most small agencies publish no camera and often no GPS feed. Schedule-only must stay SCHEDULED.' }),

  /* ---------- Worldwide ---------- */
  row({ id: 'swiss-stationboard', label: 'Swiss transport stationboard', scope: 'WORLD',
    mode: 'both', kind: 'vehicle-position-feed', bucket: 'wired',
    truth: 'PREDICTED_ARRIVAL', link: 'https://transport.opendata.ch/',
    licence: 'open transport data terms (repo wired)', access: 'keyless',
    turnsOn: 'Already wired (src/live-data-tier14.ts); departures, not positions or cameras.',
    note: 'Wired keyless stationboard. Predicted/scheduled departures only.' }),
  row({ id: 'digitraffic-fi-trains', label: 'Digitraffic Finland train GPS', scope: 'WORLD',
    mode: 'train', kind: 'vehicle-position-feed', bucket: 'catalog',
    truth: 'OBSERVED_CANDIDATE', link: 'https://www.digitraffic.fi/en/railway-traffic/',
    licence: 'CC BY (Digitraffic open data)', access: 'keyless',
    turnsOn: 'Wire gateway leg + dated probe; then observed paint with attribution.',
    note: 'Keyless open train positions (repo country-sources row). Catalog until wired+probed; not a camera.' }),
  row({ id: 'sncf-gtfsrt', label: 'SNCF GTFS-RT (France trains)', scope: 'WORLD',
    mode: 'train', kind: 'vehicle-position-feed', bucket: 'catalog',
    truth: 'PREDICTED_ARRIVAL', link: 'https://www.sncf.com/en',
    licence: 'UNKNOWN — SNCF open-data terms to record', access: 'keyless',
    turnsOn: 'Record licence, wire leg, dated probe; label predicted.',
    note: 'Repo notes keyless SNCF GTFS-RT. Trip updates, not cameras.' }),
  row({ id: 'tfl-jamcams', label: 'TfL JamCams (London street cams)', scope: 'WORLD',
    mode: 'bus', kind: 'street-traffic-cam', bucket: 'faded',
    truth: 'CAMERA_PUBLIC_LINK_OUT', link: 'https://tfl.gov.uk/info-for/open-data-users/',
    licence: 'TfL open data terms; API key for sustained use', access: 'key-required',
    turnsOn: 'Owner tap: free TfL API key, then wire + dated TEST LIVE.',
    note: 'London traffic cams showing bus corridors. Faded until key; stills/clips, not onboard video.' }),
  row({ id: 'tfl-bus-arrivals', label: 'TfL bus arrivals (London)', scope: 'WORLD',
    mode: 'bus', kind: 'vehicle-position-feed', bucket: 'faded',
    truth: 'PREDICTED_ARRIVAL', link: 'https://tfl.gov.uk/info-for/open-data-users/',
    licence: 'TfL open data terms; API key for sustained use', access: 'key-required',
    turnsOn: 'Owner tap: free TfL API key, then wire + dated TEST LIVE.',
    note: 'Predicted bus arrivals. Never present as observed bus positions or cameras.' }),
  row({ id: 'db-live-map', label: 'Deutsche Bahn live train map', scope: 'WORLD',
    mode: 'train', kind: 'vehicle-position-feed', bucket: 'catalog',
    truth: 'OBSERVED_CANDIDATE', link: 'https://www.bahn.de/',
    licence: 'UNKNOWN — DB API needs key/terms', access: 'key-required',
    turnsOn: 'DB API key (owner tap) + recorded terms; until then link-out only.',
    note: 'Public map link-out. No scraping; API route is keyed/faded in practice.' }),
  row({ id: 'skylinewebcams-stations', label: 'SkylineWebcams station/city cams', scope: 'WORLD',
    mode: 'both', kind: 'station-webcam', bucket: 'catalog',
    truth: 'CAMERA_PUBLIC_LINK_OUT', link: 'https://www.skylinewebcams.com/',
    licence: 'UNKNOWN — host terms, no embed licence recorded', access: 'none',
    turnsOn: 'Link-out only; embed needs host permission.',
    note: 'Worldwide public cams incl. station squares. Catalog link-out (repo: link-out/blocked recorded).' }),
  row({ id: 'webcamtaxi-transit', label: 'Webcamtaxi transit/station cams', scope: 'WORLD',
    mode: 'both', kind: 'station-webcam', bucket: 'catalog',
    truth: 'CAMERA_PUBLIC_LINK_OUT', link: 'https://www.webcamtaxi.com/',
    licence: 'UNKNOWN — host terms, no embed licence recorded', access: 'none',
    turnsOn: 'Link-out only; embed needs host permission.',
    note: 'Directory of public cams; each underlying host keeps its own terms.' }),
  row({ id: 'feratel-panomax-rail', label: 'feratel / Panomax alpine rail + station cams', scope: 'WORLD',
    mode: 'train', kind: 'station-webcam', bucket: 'catalog',
    truth: 'CAMERA_PUBLIC_LINK_OUT', link: 'https://www.feratel.com/',
    licence: 'UNKNOWN — embed licence commercial (repo link-out)', access: 'paid-licence',
    turnsOn: 'Link-out only; embed needs licence + owner ruling.',
    note: 'Alpine scenic-rail/station views. Repo records feratel/Panomax as link-out/blocked.' }),
  row({ id: 'mobility-database-gtfsrt', label: 'Mobility Database GTFS-RT index (world bus/train)', scope: 'WORLD',
    mode: 'both', kind: 'vehicle-position-feed', bucket: 'catalog',
    truth: 'OBSERVED_CANDIDATE', link: 'https://mobilitydatabase.org/',
    licence: 'Per-feed; index is a directory, each agency terms govern', access: 'keyless',
    turnsOn: 'Per-agency: record licence + key need, wire leg, dated probe, label truth per feed.',
    note: 'The lawful worldwide route to bus/train positions: agency feeds, one by one. Index ≠ wired; feeds vary predicted vs observed.' }),
  row({ id: 'transitland-gtfsrt', label: 'Transitland GTFS-RT index (world bus/train)', scope: 'WORLD',
    mode: 'both', kind: 'vehicle-position-feed', bucket: 'faded',
    truth: 'OBSERVED_CANDIDATE', link: 'https://www.transit.land/',
    licence: 'Per-feed; Transitland API key for sustained use', access: 'key-required',
    turnsOn: 'Owner tap: Transitland key, then per-feed licence/truth labelling.',
    note: 'Second index for agency feeds. Faded until key; never bulk-claim its feeds as wired.' }),
  row({ id: 'blocked-world-onboard-security', label: 'Worldwide onboard + station security cameras', scope: 'WORLD',
    mode: 'both', kind: 'restricted-security', bucket: 'blocked',
    truth: 'NONE_BLOCKED', link: null, licence: 'restricted — no public licence',
    access: 'none', turnsOn: 'Never. Restricted security systems; no lawful public route exists.',
    note: 'EXCLUDED everywhere: metro/bus/rail CCTV (incl. driver cab, depot, fare-gate) is security-only. Any site offering it is not lawful to use.' }),
  row({ id: 'gap-world-metro-platform-cams', label: 'World metro platform public webcams', scope: 'WORLD',
    mode: 'train', kind: 'station-webcam', bucket: 'gap',
    truth: 'NONE_GAP', link: null, licence: 'UNKNOWN — no source recorded',
    access: 'none', turnsOn: 'An official agency public platform cam with recorded licence (rare/none known).',
    note: 'GAP: metros publish arrivals/positions, not platform video. Do not fill with security-cam claims.' }),
  row({ id: 'gap-world-bus-cams', label: 'Worldwide public bus cameras (onboard/exterior)', scope: 'WORLD',
    mode: 'bus', kind: 'station-webcam', bucket: 'gap',
    truth: 'NONE_GAP', link: null, licence: 'UNKNOWN — no lawful public source recorded',
    access: 'none', turnsOn: 'An agency deliberately publishing a public bus cam with licence (none catalogued).',
    note: 'GAP, honestly: the lawful bus product worldwide is GPS/arrivals + street cams, not bus video.' }),
] as const;

export interface BusTrainCamCounts {
  total: number; wired: number; catalog: number; faded: number;
  gap: number; blocked: number;
  byScope: Record<'NYC' | 'US' | 'WORLD', number>;
  byMode: Record<'bus' | 'train' | 'both', number>;
  cameras: number;          // station/railfan/street camera rows
  positionFeeds: number;    // NOT cameras
  predicted: number; observedCandidate: number;
}

export function busTrainCamCounts(
  rows: readonly BusTrainCamRow[] = BUS_TRAIN_CAM_ROWS,
): BusTrainCamCounts {
  const c: BusTrainCamCounts = {
    total: rows.length, wired: 0, catalog: 0, faded: 0, gap: 0, blocked: 0,
    byScope: { NYC: 0, US: 0, WORLD: 0 },
    byMode: { bus: 0, train: 0, both: 0 },
    cameras: 0, positionFeeds: 0, predicted: 0, observedCandidate: 0,
  };
  for (const r of rows) {
    c[r.bucket]++; c.byScope[r.scope]++; c.byMode[r.mode]++;
    if (r.kind === 'vehicle-position-feed') c.positionFeeds++;
    else if (r.kind !== 'restricted-security') c.cameras++;
    if (r.truth === 'PREDICTED_ARRIVAL') c.predicted++;
    if (r.truth === 'OBSERVED_CANDIDATE') c.observedCandidate++;
  }
  return c;
}

export function countsSum(c: BusTrainCamCounts): boolean {
  return c.wired + c.catalog + c.faded + c.gap + c.blocked === c.total
    && c.byScope.NYC + c.byScope.US + c.byScope.WORLD === c.total
    && c.byMode.bus + c.byMode.train + c.byMode.both === c.total;
}

/** Plain-language label the UI must show; never "live". */
export function rowLabel(r: BusTrainCamRow): string {
  switch (r.bucket) {
    case 'blocked': return 'Blocked — restricted security camera, excluded. No public feed exists.';
    case 'gap': return 'Gap — no lawful public source catalogued yet.';
    case 'faded': return `Waiting — ${r.turnsOn}`;
    case 'wired':
      return r.truth === 'PREDICTED_ARRIVAL'
        ? 'Wired — predicted arrivals only, not positions, not a camera.'
        : 'Wired — unmeasured until fetched.';
    case 'catalog':
      return r.kind === 'vehicle-position-feed'
        ? 'Catalog — agency feed listed, not wired; truth label applies.'
        : 'Catalog — public camera, link-out only, unmeasured until it plays there.';
  }
}

export function busTrainCamProblems(
  rows: readonly BusTrainCamRow[] = BUS_TRAIN_CAM_ROWS,
): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const r of rows) {
    if (ids.has(r.id)) out.push(`duplicate id ${r.id}`);
    ids.add(r.id);
    if (r.isLive !== false) out.push(`${r.id}: catalog must never claim live`);
    if (r.bucket === 'blocked') {
      if (r.kind !== 'restricted-security') out.push(`${r.id}: blocked must be restricted-security`);
      if (r.link !== null) out.push(`${r.id}: blocked row must carry no link`);
      if (r.truth !== 'NONE_BLOCKED' || r.access !== 'none')
        out.push(`${r.id}: blocked row truth/access must be NONE_BLOCKED/none`);
      if (r.canEmbed || r.canPaintObserved) out.push(`${r.id}: blocked row must be fully inert`);
    }
    if (r.kind === 'restricted-security' && r.bucket !== 'blocked')
      out.push(`${r.id}: restricted-security must be blocked`);
    if (r.bucket === 'gap' && (r.link !== null || r.truth !== 'NONE_GAP'))
      out.push(`${r.id}: gap row must have link:null and NONE_GAP`);
    if ((r.bucket === 'wired' || r.bucket === 'catalog' || r.bucket === 'faded')
        && !r.link) out.push(`${r.id}: ${r.bucket} row needs an official link`);
    if (r.truth === 'PREDICTED_ARRIVAL' && r.canPaintObserved)
      out.push(`${r.id}: predicted must never paint observed`);
    if (r.canPaintObserved && r.truth !== 'OBSERVED_CANDIDATE')
      out.push(`${r.id}: observed paint needs OBSERVED_CANDIDATE truth`);
    if (r.access === 'key-required' && r.bucket === 'wired')
      out.push(`${r.id}: key-required row cannot be wired without the key tap`);
    if (!r.turnsOn || !r.note || !r.licence)
      out.push(`${r.id}: turnsOn/note/licence required (UNKNOWN is a valid licence)`);
  }
  const c = busTrainCamCounts(rows);
  if (!countsSum(c)) out.push('counts do not sum to total');
  if (c.blocked < 1) out.push('blocked restricted rows must be named, not omitted');
  if (c.gap < 1) out.push('gap rows must be named; "all" is never claimed');
  return out;
}

export const BUS_TRAIN_CAM_LAW = [
  'Onboard/platform/depot security cameras: BLOCKED_EXCLUDED everywhere, link:null, never fetched or scraped.',
  'A position/arrival feed is not a camera; PREDICTED_ARRIVAL never paints as observed or live.',
  'Catalog camera = link-out, unmeasured until it plays at the host; embed only with recorded licence + owner ruling.',
  'Faded = inert: key/approval/licence owed, named in turnsOn; no fetch, no play, no analysis.',
  'Counts are rows in this catalog, never world totals; missing coverage is a named GAP row.',
  'No scraping, no keys, no signup in this lane; keyed rows wait for the owner tap queue.',
] as const;
