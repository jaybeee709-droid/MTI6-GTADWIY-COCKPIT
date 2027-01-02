/* World Reality — transit authorities worldwide (Lane E, 2026-12-30).
 *
 * OWNER CLARIFICATION: MTA is the EXAMPLE CLASS, not the scope.
 * Every transit-authority tracker source like it, worldwide, is
 * registered here. Sources feed MTI6's OWN look (design law below):
 * black / navy / electric-blue / cyan, pop-up detail panel. A
 * provider's UI, map style, colours, icons or branding are NEVER
 * copied beyond the attribution / licence text its terms require;
 * every feed is normalized into the MTI6 entity / panel contract
 * below before anything renders.
 *
 * REPO-FIRST (checked 2026-12-30 before building, reused):
 * - src/transport-live-layers.ts: MTA GTFS-RT KEYLESS_WIRED but
 *   PREDICTED_ARRIVAL (feed bytes CONNECTION_TESTED 2026-12-27,
 *   gateway mta.gtfsRt — predicted arrivals, NOT train positions),
 *   MTA Bus FADED_TAP_QUEUE (keyless path unverified), TfL
 *   FADED_TAP_QUEUE (key terms unverified in repo), Mobility
 *   Database KEYLESS_CATALOG / CATALOG_ONLY (CC0 metadata), plus
 *   NO_DATA and the public-unit-id-only privacy law.
 * - src/world-reality-sources.ts: Mobility Database catalog row and
 *   MTA wired row split honestly (catalog != wired != live);
 *   bus-rail category sourceIds [mobility-database, mta].
 * - src/global-databases.ts + global-database-categories.ts:
 *   transport-gtfs category — Mobility Database CATALOG, agency
 *   GTFS/GTFS-RT (MTA, TfL, SNCF…) WIRED as a class, Digitraffic
 *   CATALOG, 511/DOT FADED, global transit truth GAP.
 * - No other authority named below had a row in those files
 *   (grep 2026-12-30): each is DISCOVERED here as a faded row —
 *   named, readable, inert — with auth / feed / licence UNKNOWN.
 *
 * HONESTY LAWS: UNKNOWN is never guessed into keyless or keyed; no
 * endpoint, licence, quota or live claim is invented (endpoint is
 * NO_DATA on every row until a dated probe records a real one);
 * a catalog row is discovery, never a vehicle; predicted arrivals
 * never paint a moving vehicle; schedule is labelled SCHEDULED;
 * faded = readable + inert + tap explains what turns it on;
 * bright only when wired with dated evidence. Keyed (or
 * auth-unknown) rows sit in the tap queue: verify auth/terms
 * first, owner secure-box tap only if a key is required, then a
 * dated probe — Muse never signs up or fetches a key.
 * CAN_EXECUTE=false: nothing here books, pays, dispatches or
 * moves a real vehicle; public unit ids only, never a driver,
 * passenger, plate or payment identity. */
import { NO_DATA, agencyFeed } from './transport-live-layers';

export const WORLD_REALITY_TRANSIT_CAN_EXECUTE = false as const;
/* Canonical CAN_EXECUTE lives in wallet-pipeline (single definition,
 * honesty-gates pin); re-exported here, never redefined. */
export { CAN_EXECUTE } from './wallet-pipeline';
import { CAN_EXECUTE } from './wallet-pipeline';
export const WORLD_REALITY_TRANSIT_DATE = '2026-12-30' as const;
export const WORLD_REALITY_TRANSIT_CHECKED_FILES = [
  'src/transport-live-layers.ts',
  'src/world-reality-sources.ts',
  'src/global-databases.ts',
  'src/global-database-categories.ts',
] as const;
export { NO_DATA };

/* ------------------------------------------------------------------ */
/* Design law — sources feed MTI6's own look, never provider UI.      */
/* Palette hexes are the repo's own (appearance.ts electric-blue /    */
/* space-command themes), not any transit provider's brand colours.   */
/* ------------------------------------------------------------------ */

export const MTI6_TRANSIT_DESIGN_LAW = {
  look: 'MTI6 own look on every transit surface, every authority',
  background: '#050505', // matte black (appearance electric-blue)
  navySurface: '#081120', // deep navy (appearance space-command)
  accentElectricBlue: '#00B7FF',
  highlightCyan: '#33CFFF',
  detailSurface: 'MTI6 pop-up detail panel (normalized entity)',
  providerUiCopied: false,
  providerMapStyleCopied: false,
  providerBrandingBeyondAttribution: false,
  attributionShown: true, // operator + licence text, as terms require
  licenceTextShownWhenKnown: true,
  licenceUnknownShownAsUnknown: true,
  brightOnlyWhenWired: true,
  fadedReadableAndInert: true, // waiting on feed / sign-up tap
  tapExplainsWhatTurnsItOn: true,
  predictedArrivalNeverPaintedAsPosition: true,
  scheduleLabelledScheduled: true,
  unknownNeverZero: true,
} as const;

/* ------------------------------------------------------------------ */
/* Registry types.                                                    */
/* ------------------------------------------------------------------ */

export type TransitRegion = 'GLOBAL' | 'NORTH_AMERICA' | 'EUROPE'
  | 'ASIA' | 'OCEANIA' | 'SOUTH_AMERICA' | 'AFRICA';
export const TRANSIT_REGIONS: TransitRegion[] = [
  'GLOBAL', 'NORTH_AMERICA', 'EUROPE', 'ASIA', 'OCEANIA',
  'SOUTH_AMERICA', 'AFRICA',
];

/** wired = dated repo evidence; catalog = discovery index only;
 *  faded = named, readable, inert, verification/tap owed;
 *  gap = coverage scope with no authority source identified yet
 *  (coverage register below; no registry row claims it today). */
export type TransitStatus = 'wired' | 'catalog' | 'faded' | 'gap';
export const TRANSIT_STATUSES: TransitStatus[] = [
  'wired', 'catalog', 'faded', 'gap',
];

/** UNKNOWN until terms are read — never assumed keyless or keyed. */
export type TransitAuth = 'keyless' | 'keyed' | 'UNKNOWN';

/** Feed kinds to CHECK for, in order. Candidate != verified: a
 *  kind moves to verifiedFeedKinds only with dated repo evidence. */
export type TransitFeedKind = 'GTFS' | 'GTFS-RT' | 'API' | 'CATALOG';

export type TransitMode = 'metro' | 'bus' | 'tram' | 'light-rail'
  | 'BRT' | 'commuter-rail' | 'regional-rail' | 'ferry' | 'cable-car'
  | 'trolleybus';

/** What the row can honestly show today. NO_DATA paints nothing. */
export type TransitPositionTruth = 'OBSERVED_POSITION'
  | 'PREDICTED_ARRIVAL' | 'SCHEDULE_ONLY' | 'CATALOG_ONLY' | 'NO_DATA';

export interface TransitAuthority {
  id: string;
  label: string;
  operator: string;
  kind: 'AUTHORITY' | 'INDEX';
  country: string;
  city: string;
  region: TransitRegion;
  /** Modes the authority publicly runs (class knowledge); this is
   *  NOT a claim that any feed covers them — feed truth is below. */
  modes: TransitMode[];
  candidateFeedKinds: TransitFeedKind[];
  verifiedFeedKinds: TransitFeedKind[];
  auth: TransitAuth;
  authNote: string;
  /** Exact licence where repo-verified, else UNKNOWN. */
  licence: string;
  /** Always NO_DATA here: endpoints are recorded only by a dated
   *  probe, never invented in a registry row. */
  endpoint: typeof NO_DATA;
  /** Existing gateway action ref, or NO_DATA — never invented. */
  gatewayRef: string;
  /** Existing transport-live-layers feed id this row reuses. */
  repoFeedId: string | null;
  status: TransitStatus;
  positionTruth: TransitPositionTruth;
  /** True only for a wired observed-position feed. None today:
   *  MTA wired is predicted arrivals, which never paints. */
  canPaintObserved: boolean;
  evidence: string;
  /** Faded: what the owner's tap / verification does. */
  tapStep: string;
  ownerTapQueue: boolean;
  signupByClaude: false;
  canExecute: false;
}

const CANDIDATE: TransitFeedKind[] = ['GTFS', 'GTFS-RT', 'API'];
const UNVERIFIED_EVIDENCE = 'Named by owner 2026-12-30 (MTA example '
  + 'class, worldwide); no row in checked repo files — feed, auth '
  + 'and licence unverified, endpoint not invented';
const VERIFY_TAP = 'Verify first via the Mobility Database index: '
  + 'does a feed exist, what auth/licence do its terms state? '
  + 'Keyless -> dated probe; keyed -> owner secure-box tap, then '
  + 'dated probe. Faded/inert, paints nothing until then.';

type AuthoritySeed = Partial<TransitAuthority> & Pick<
  TransitAuthority, 'id' | 'label' | 'country' | 'city' | 'region' | 'modes'>;

const A = (s: AuthoritySeed): TransitAuthority => ({
  operator: s.label, kind: 'AUTHORITY',
  candidateFeedKinds: [...CANDIDATE], verifiedFeedKinds: [],
  auth: 'UNKNOWN',
  authNote: 'UNKNOWN — terms not read in repo; do not assume '
    + 'keyless or keyed, no signup/key-fetch by Muse',
  licence: 'UNKNOWN — not read in repo; display/redistribution '
    + 'rights unverified',
  endpoint: NO_DATA, gatewayRef: NO_DATA, repoFeedId: null,
  status: 'faded', positionTruth: 'NO_DATA', canPaintObserved: false,
  evidence: UNVERIFIED_EVIDENCE, tapStep: VERIFY_TAP,
  ownerTapQueue: true, signupByClaude: false, canExecute: false,
  ...s,
});

/* ------------------------------------------------------------------ */
/* The registry: 1 index leg + 55 named authorities. Slash pairs in   */
/* the owner list (SFMTA/BART, RATP/IDFM, BVG/VBB, Irish Rail/        */
/* BusConnects, Tokyo Metro/Toei, BMTC/BEST) are separate rows —      */
/* distinct authorities, distinct feeds to verify.                    */
/* ------------------------------------------------------------------ */

export const TRANSIT_AUTHORITIES: TransitAuthority[] = [
  /* Index leg — discovery for every authority below. */
  A({ id: 'mobility-database', label: 'Mobility Database',
    operator: 'MobilityData', kind: 'INDEX', country: 'Global',
    city: 'Global feed index', region: 'GLOBAL',
    modes: ['metro', 'bus', 'tram', 'light-rail', 'BRT',
      'commuter-rail', 'regional-rail', 'ferry'],
    candidateFeedKinds: ['CATALOG'],
    verifiedFeedKinds: ['CATALOG'],
    auth: 'keyless',
    authNote: 'catalog metadata keyless in repo triage; each '
      + 'discovered agency feed carries its own auth',
    licence: 'CC0 catalog metadata (repo cite); per-agency feed '
      + 'terms govern any feed downloaded',
    repoFeedId: 'mobility-database', status: 'catalog',
    positionTruth: 'CATALOG_ONLY', ownerTapQueue: false,
    evidence: 'transport-live-layers KEYLESS_CATALOG/CATALOG_ONLY '
      + '(8,204 GTFS feeds in repo note); global-databases CATALOG; '
      + 'world-reality-sources catalog row. A catalog row is not a '
      + 'schedule, arrival or vehicle position.',
    tapStep: 'No owner tap. Discover an authority feed here, then '
      + 'verify that feed itself (terms + dated probe).' }),

  /* North America (13). MTA is the wired example class. */
  A({ id: 'mta-nyc', label: 'MTA (New York)',
    operator: 'Metropolitan Transportation Authority (MTA)',
    country: 'United States', city: 'New York City',
    region: 'NORTH_AMERICA',
    modes: ['metro', 'bus', 'commuter-rail'],
    verifiedFeedKinds: ['GTFS', 'GTFS-RT'],
    auth: 'keyless',
    authNote: 'GTFS-RT rail leg keyless/wired in repo; exact '
      + 'keyless MTA Bus path unverified (separate faded leg, '
      + 'tap queue below)',
    licence: 'per-agency terms (repo); exact licence text UNKNOWN '
      + '— read before reuse beyond display',
    gatewayRef: 'mta.gtfsRt', repoFeedId: 'mta-gtfs-rt',
    status: 'wired', positionTruth: 'PREDICTED_ARRIVAL',
    ownerTapQueue: false,
    evidence: 'transport-live-layers mta-gtfs-rt KEYLESS_WIRED/'
      + 'PREDICTED_ARRIVAL, feed bytes CONNECTION_TESTED '
      + '2026-12-27, gateway mta.gtfsRt; mta-bus FADED_TAP_QUEUE; '
      + 'global-databases agency GTFS/GTFS-RT WIRED. Predicted '
      + 'arrivals are not live train positions.',
    tapStep: 'None for predicted arrivals. Bus positions: owner '
      + 'tap to verify the keyless path or sign up for the bus '
      + 'key via secure box, then dated probe.' }),
  A({ id: 'nj-transit', label: 'NJ Transit', country: 'United States',
    city: 'New Jersey', region: 'NORTH_AMERICA',
    modes: ['bus', 'commuter-rail', 'light-rail'] }),
  A({ id: 'septa', label: 'SEPTA', country: 'United States',
    city: 'Philadelphia', region: 'NORTH_AMERICA',
    modes: ['metro', 'bus', 'tram', 'commuter-rail'] }),
  A({ id: 'mbta', label: 'MBTA', country: 'United States',
    city: 'Boston', region: 'NORTH_AMERICA',
    modes: ['metro', 'light-rail', 'bus', 'commuter-rail', 'ferry'] }),
  A({ id: 'cta', label: 'CTA', country: 'United States',
    city: 'Chicago', region: 'NORTH_AMERICA', modes: ['metro', 'bus'] }),
  A({ id: 'la-metro', label: 'LA Metro', country: 'United States',
    city: 'Los Angeles', region: 'NORTH_AMERICA',
    modes: ['metro', 'light-rail', 'bus', 'BRT'] }),
  A({ id: 'sfmta', label: 'SFMTA', country: 'United States',
    city: 'San Francisco Bay Area', region: 'NORTH_AMERICA',
    modes: ['bus', 'tram', 'cable-car'] }),
  A({ id: 'bart', label: 'BART', country: 'United States',
    city: 'San Francisco Bay Area', region: 'NORTH_AMERICA',
    modes: ['metro', 'commuter-rail'] }),
  A({ id: 'king-county-metro', label: 'King County Metro',
    country: 'United States', city: 'Seattle',
    region: 'NORTH_AMERICA', modes: ['bus', 'BRT', 'ferry'] }),
  A({ id: 'ttc', label: 'TTC', country: 'Canada', city: 'Toronto',
    region: 'NORTH_AMERICA', modes: ['metro', 'tram', 'bus'] }),
  A({ id: 'translink-vancouver', label: 'TransLink',
    country: 'Canada', city: 'Vancouver', region: 'NORTH_AMERICA',
    modes: ['metro', 'bus', 'ferry', 'commuter-rail'] }),
  A({ id: 'stm', label: 'STM', country: 'Canada', city: 'Montreal',
    region: 'NORTH_AMERICA', modes: ['metro', 'bus'] }),
  A({ id: 'mexico-city', label: 'Mexico City transit authorities',
    country: 'Mexico', city: 'Mexico City', region: 'NORTH_AMERICA',
    modes: ['metro', 'bus', 'BRT', 'tram', 'cable-car'] }),

  /* Europe (17). TfL already faded in repo; the rest unverified. */
  A({ id: 'tfl', label: 'TfL', operator: 'Transport for London',
    country: 'United Kingdom', city: 'London', region: 'EUROPE',
    modes: ['metro', 'bus', 'tram', 'light-rail', 'commuter-rail',
      'ferry', 'cable-car'],
    verifiedFeedKinds: [],
    authNote: 'UNKNOWN — key terms unverified in repo '
      + '(transport-live-layers tfl FADED_TAP_QUEUE)',
    repoFeedId: 'tfl', status: 'faded',
    evidence: 'transport-live-layers tfl FADED_TAP_QUEUE/'
      + 'PREDICTED_ARRIVAL, gateway NO_DATA; global-databases '
      + 'names TfL in the agency GTFS/GTFS-RT class row. No dated '
      + 'probe, no key fetched.',
    tapStep: 'Verify TfL terms first; owner API-key tap via '
      + 'secure box only if required, then dated probe. '
      + 'Faded/inert until then.' }),
  A({ id: 'ratp', label: 'RATP', country: 'France', city: 'Paris',
    region: 'EUROPE', modes: ['metro', 'bus', 'tram', 'commuter-rail'] }),
  A({ id: 'idfm', label: 'Île-de-France Mobilités (IDFM)',
    country: 'France', city: 'Paris', region: 'EUROPE',
    modes: ['metro', 'bus', 'tram', 'commuter-rail', 'regional-rail'] }),
  A({ id: 'bvg', label: 'BVG', country: 'Germany', city: 'Berlin',
    region: 'EUROPE', modes: ['metro', 'tram', 'bus', 'ferry'] }),
  A({ id: 'vbb', label: 'VBB', country: 'Germany', city: 'Berlin',
    region: 'EUROPE',
    modes: ['regional-rail', 'commuter-rail', 'metro', 'tram',
      'bus', 'ferry'] }),
  A({ id: 'wiener-linien', label: 'Wiener Linien', country: 'Austria',
    city: 'Vienna', region: 'EUROPE', modes: ['metro', 'tram', 'bus'] }),
  A({ id: 'tmb', label: 'TMB', country: 'Spain', city: 'Barcelona',
    region: 'EUROPE', modes: ['metro', 'bus'] }),
  A({ id: 'atm-milan', label: 'ATM Milan', country: 'Italy',
    city: 'Milan', region: 'EUROPE',
    modes: ['metro', 'tram', 'bus', 'trolleybus'] }),
  A({ id: 'gvb', label: 'GVB', country: 'Netherlands',
    city: 'Amsterdam', region: 'EUROPE',
    modes: ['metro', 'tram', 'bus', 'ferry'] }),
  A({ id: 'sl-stockholm', label: 'SL Stockholm', country: 'Sweden',
    city: 'Stockholm', region: 'EUROPE',
    modes: ['metro', 'tram', 'bus', 'commuter-rail', 'ferry'] }),
  A({ id: 'hsl-helsinki', label: 'HSL Helsinki', country: 'Finland',
    city: 'Helsinki', region: 'EUROPE',
    modes: ['metro', 'tram', 'bus', 'commuter-rail', 'ferry'] }),
  A({ id: 'dsb', label: 'DSB', country: 'Denmark',
    city: 'Copenhagen / Denmark', region: 'EUROPE',
    modes: ['regional-rail', 'commuter-rail'] }),
  A({ id: 'sbb', label: 'SBB', country: 'Switzerland',
    city: 'Switzerland (national)', region: 'EUROPE',
    modes: ['regional-rail', 'commuter-rail'] }),
  A({ id: 'ns', label: 'NS', country: 'Netherlands',
    city: 'Netherlands (national)', region: 'EUROPE',
    modes: ['regional-rail'] }),
  A({ id: 'irish-rail', label: 'Irish Rail', country: 'Ireland',
    city: 'Dublin / Ireland', region: 'EUROPE',
    modes: ['regional-rail', 'commuter-rail'] }),
  A({ id: 'busconnects', label: 'BusConnects (NTA)', country: 'Ireland',
    city: 'Dublin / Ireland', region: 'EUROPE', modes: ['bus'] }),
  A({ id: 'emt-madrid', label: 'EMT Madrid', country: 'Spain',
    city: 'Madrid', region: 'EUROPE', modes: ['bus'] }),

  /* Asia (11). */
  A({ id: 'tokyo-metro', label: 'Tokyo Metro', country: 'Japan',
    city: 'Tokyo', region: 'ASIA', modes: ['metro'] }),
  A({ id: 'toei', label: 'Toei Transportation', country: 'Japan',
    city: 'Tokyo', region: 'ASIA', modes: ['metro', 'tram', 'bus'] }),
  A({ id: 'seoul-metro', label: 'Seoul Metro', country: 'South Korea',
    city: 'Seoul', region: 'ASIA', modes: ['metro'] }),
  A({ id: 'hk-mtr', label: 'Hong Kong MTR', country: 'Hong Kong',
    city: 'Hong Kong', region: 'ASIA',
    modes: ['metro', 'light-rail', 'bus'] }),
  A({ id: 'singapore-lta', label: 'Singapore LTA',
    country: 'Singapore', city: 'Singapore', region: 'ASIA',
    modes: ['metro', 'light-rail', 'bus'] }),
  A({ id: 'taipei-metro', label: 'Taipei Metro', country: 'Taiwan',
    city: 'Taipei', region: 'ASIA', modes: ['metro'] }),
  A({ id: 'delhi-metro', label: 'Delhi Metro', country: 'India',
    city: 'Delhi', region: 'ASIA', modes: ['metro'] }),
  A({ id: 'bmtc', label: 'BMTC', country: 'India', city: 'Bengaluru',
    region: 'ASIA', modes: ['bus'] }),
  A({ id: 'best', label: 'BEST', country: 'India', city: 'Mumbai',
    region: 'ASIA', modes: ['bus'] }),
  A({ id: 'transjakarta', label: 'TransJakarta', country: 'Indonesia',
    city: 'Jakarta', region: 'ASIA', modes: ['BRT', 'bus'] }),
  A({ id: 'bangkok-bma', label: 'Bangkok BMA', country: 'Thailand',
    city: 'Bangkok', region: 'ASIA', modes: ['bus', 'BRT'],
    evidence: UNVERIFIED_EVIDENCE + '; BMA is the city authority '
      + 'class named by owner — which operator feed (if any) it '
      + 'publishes is itself part of verification' }),

  /* Oceania (4). */
  A({ id: 'transport-for-nsw', label: 'Transport for NSW',
    country: 'Australia', city: 'Sydney', region: 'OCEANIA',
    modes: ['metro', 'regional-rail', 'bus', 'ferry', 'light-rail'] }),
  A({ id: 'ptv-melbourne', label: 'PTV Melbourne',
    country: 'Australia', city: 'Melbourne', region: 'OCEANIA',
    modes: ['regional-rail', 'tram', 'bus'] }),
  A({ id: 'translink-brisbane', label: 'Translink Brisbane',
    country: 'Australia', city: 'Brisbane', region: 'OCEANIA',
    modes: ['regional-rail', 'bus', 'ferry', 'light-rail'] }),
  A({ id: 'at-auckland', label: 'Auckland Transport (AT)',
    country: 'New Zealand', city: 'Auckland', region: 'OCEANIA',
    modes: ['regional-rail', 'bus', 'ferry'] }),

  /* South America (5). */
  A({ id: 'sptrans', label: 'SPTrans', country: 'Brazil',
    city: 'São Paulo', region: 'SOUTH_AMERICA', modes: ['bus'] }),
  A({ id: 'transmilenio', label: 'TransMilenio', country: 'Colombia',
    city: 'Bogotá', region: 'SOUTH_AMERICA',
    modes: ['BRT', 'bus', 'cable-car'] }),
  A({ id: 'metro-santiago', label: 'Metro de Santiago',
    country: 'Chile', city: 'Santiago', region: 'SOUTH_AMERICA',
    modes: ['metro'] }),
  A({ id: 'subte-buenos-aires', label: 'Subte Buenos Aires',
    country: 'Argentina', city: 'Buenos Aires',
    region: 'SOUTH_AMERICA', modes: ['metro', 'tram'] }),
  A({ id: 'metropolitano-lima', label: 'Metropolitano Lima',
    country: 'Peru', city: 'Lima', region: 'SOUTH_AMERICA',
    modes: ['BRT', 'bus'] }),

  /* Africa (5). */
  A({ id: 'myciti', label: 'MyCiTi', country: 'South Africa',
    city: 'Cape Town', region: 'AFRICA', modes: ['BRT', 'bus'] }),
  A({ id: 'gautrain', label: 'Gautrain', country: 'South Africa',
    city: 'Gauteng (Johannesburg–Pretoria)', region: 'AFRICA',
    modes: ['regional-rail', 'bus'] }),
  A({ id: 'lamata', label: 'Lagos LAMATA', country: 'Nigeria',
    city: 'Lagos', region: 'AFRICA',
    modes: ['bus', 'BRT', 'regional-rail', 'ferry'] }),
  A({ id: 'nairobi-nms', label: 'Nairobi NMS', country: 'Kenya',
    city: 'Nairobi', region: 'AFRICA', modes: ['bus'],
    evidence: UNVERIFIED_EVIDENCE + '; current authority/feed '
      + 'publisher for Nairobi transit is itself part of '
      + 'verification — nothing assumed' }),
  A({ id: 'cairo-metro', label: 'Cairo Metro', country: 'Egypt',
    city: 'Cairo', region: 'AFRICA', modes: ['metro'] }),
];

export const transitAuthority = (id: string): TransitAuthority | null =>
  TRANSIT_AUTHORITIES.find(a => a.id === id) ?? null;
export const transitAuthoritiesByRegion = (
  region: TransitRegion,
): TransitAuthority[] =>
  TRANSIT_AUTHORITIES.filter(a => a.region === region);

/* ------------------------------------------------------------------ */
/* Keyed / auth-unknown tap queue. Derived, never hand-counted:       */
/* every faded authority, plus the MTA Bus sub-leg (repo faded).      */
/* Queue step is verify-first; a key tap happens only if the terms    */
/* actually require one. Muse signs up for nothing.                   */
/* ------------------------------------------------------------------ */

export interface TransitTapQueueItem {
  id: string;
  authorityId: string;
  label: string;
  country: string;
  city: string;
  auth: TransitAuth;
  /** What turns it on, in order. */
  steps: string[];
  ownerTap: string;
  signupByClaude: false;
  canExecute: false;
}

const TAP_STEPS = [
  '1. Mobility Database index check: feed exists? GTFS / GTFS-RT / API?',
  '2. Read the feed terms: auth (keyless/keyed), licence, attribution',
  '3. Keyed only: owner sign-up + key paste via secure box (his tap)',
  '4. Dated probe; only then status can leave faded',
];

export const TRANSIT_TAP_QUEUE: TransitTapQueueItem[] = [
  ...TRANSIT_AUTHORITIES.filter(a => a.ownerTapQueue).map(a => ({
    id: `tap:${a.id}`, authorityId: a.id, label: a.label,
    country: a.country, city: a.city, auth: a.auth,
    steps: [...TAP_STEPS],
    ownerTap: a.tapStep,
    signupByClaude: false as const, canExecute: false as const,
  })),
  { id: 'tap:mta-bus', authorityId: 'mta-nyc',
    label: 'MTA Bus vehicle positions (sub-leg)',
    country: 'United States', city: 'New York City',
    auth: 'UNKNOWN' as TransitAuth,
    steps: [...TAP_STEPS],
    ownerTap: 'Verify the exact keyless MTA Bus path, or owner '
      + 'sign-up for the bus key via secure box, then dated probe '
      + '(transport-live-layers mta-bus FADED_TAP_QUEUE).',
    signupByClaude: false as const, canExecute: false as const },
];

/* ------------------------------------------------------------------ */
/* Coverage register, per place. Derived from the registry (places    */
/* with two authorities share one row) plus explicit GAP scopes:      */
/* the named list is not the whole world and is never claimed so.     */
/* ------------------------------------------------------------------ */

export interface TransitCoverageRow {
  id: string;
  place: string;
  country: string;
  region: TransitRegion | 'MIDDLE_EAST_CENTRAL_ASIA';
  authorityIds: string[];
  status: TransitStatus;
  truthNote: string;
}

const GAP_SCOPES: TransitCoverageRow[] = [
  { id: 'gap:middle-east-central-asia',
    place: 'Middle East + Central Asia cities',
    country: 'multiple', region: 'MIDDLE_EAST_CENTRAL_ASIA',
    authorityIds: [], status: 'gap',
    truthNote: 'No authority named yet — NO_DATA, never invented. '
      + 'Owner names a city/authority or it stays a gap.' },
  { id: 'gap:north-america-other', place: 'Other North America cities',
    country: 'multiple', region: 'NORTH_AMERICA', authorityIds: [],
    status: 'gap',
    truthNote: 'Beyond the 13 named rows: discover per city via '
      + 'Mobility Database, then verify; NO_DATA until then.' },
  { id: 'gap:europe-other', place: 'Other Europe cities',
    country: 'multiple', region: 'EUROPE', authorityIds: [],
    status: 'gap',
    truthNote: 'Beyond the 17 named rows: per-city discovery + '
      + 'terms check, NO_DATA until then; SNCF/Digitraffic already '
      + 'catalogued in repo transport layers, not re-registered here.' },
  { id: 'gap:asia-other', place: 'Other Asia cities',
    country: 'multiple', region: 'ASIA', authorityIds: [],
    status: 'gap',
    truthNote: 'Beyond the 11 named rows: NO_DATA until a named '
      + 'authority feed is verified.' },
  { id: 'gap:oceania-south-america-other',
    place: 'Other Oceania + South America cities',
    country: 'multiple', region: 'OCEANIA', authorityIds: [],
    status: 'gap',
    truthNote: 'Beyond the 4 + 5 named rows: NO_DATA until verified.' },
  { id: 'gap:africa-other', place: 'Other Africa cities',
    country: 'multiple', region: 'AFRICA', authorityIds: [],
    status: 'gap',
    truthNote: 'Beyond the 5 named rows: NO_DATA until verified; '
      + 'informal-transit data is never fabricated.' },
];

export function transitCoverageRegister(): TransitCoverageRow[] {
  const byPlace = new Map<string, TransitCoverageRow>();
  for (const a of TRANSIT_AUTHORITIES) {
    if (a.kind === 'INDEX') continue;
    const key = `${a.city}|${a.country}`;
    const row = byPlace.get(key) ?? {
      id: `place:${a.id}`, place: a.city, country: a.country,
      region: a.region, authorityIds: [], status: 'faded' as TransitStatus,
      truthNote: '',
    };
    row.authorityIds.push(a.id);
    if (a.status === 'wired') row.status = 'wired';
    byPlace.set(key, row);
  }
  const places = [...byPlace.values()].map(row => ({
    ...row,
    truthNote: row.status === 'wired'
      ? 'Wired leg present (see authority row for its exact '
        + 'truth — predicted arrivals are not positions); other '
        + 'legs in this place stay faded until verified.'
      : 'Named authority, faded: readable + inert, NO_DATA '
        + 'painted, tap explains verification/key steps.',
  }));
  return [...places, ...GAP_SCOPES];
}

/* ------------------------------------------------------------------ */
/* Counts — every part sums to its total, derived not hand-typed.     */
/* ------------------------------------------------------------------ */

export function transitCounts(): {
  registryTotal: number;
  authorities: number;
  indexLegs: number;
  byStatus: Record<TransitStatus, number>;
  byRegion: Record<TransitRegion, number>;
  byAuth: Record<TransitAuth, number>;
  tapQueue: number;
  coverageTotal: number;
  coverageByStatus: Record<TransitStatus, number>;
  canPaintObserved: number;
} {
  const byStatus: Record<TransitStatus, number> =
    { wired: 0, catalog: 0, faded: 0, gap: 0 };
  const byRegion = Object.fromEntries(
    TRANSIT_REGIONS.map(r => [r, 0])) as Record<TransitRegion, number>;
  const byAuth: Record<TransitAuth, number> =
    { keyless: 0, keyed: 0, UNKNOWN: 0 };
  for (const a of TRANSIT_AUTHORITIES) {
    byStatus[a.status]++; byRegion[a.region]++; byAuth[a.auth]++;
  }
  const coverage = transitCoverageRegister();
  const coverageByStatus: Record<TransitStatus, number> =
    { wired: 0, catalog: 0, faded: 0, gap: 0 };
  for (const row of coverage) coverageByStatus[row.status]++;
  return {
    registryTotal: TRANSIT_AUTHORITIES.length,
    authorities: TRANSIT_AUTHORITIES.filter(a => a.kind === 'AUTHORITY').length,
    indexLegs: TRANSIT_AUTHORITIES.filter(a => a.kind === 'INDEX').length,
    byStatus, byRegion, byAuth,
    tapQueue: TRANSIT_TAP_QUEUE.length,
    coverageTotal: coverage.length, coverageByStatus,
    canPaintObserved: TRANSIT_AUTHORITIES
      .filter(a => a.canPaintObserved).length,
  };
}

/* ------------------------------------------------------------------ */
/* Normalization contract: any provider feed -> MTI6 entity/panel.    */
/* Allowlist ingest; driver/passenger/plate/payment fields are        */
/* stripped by name (values never kept). Truth only downgrades: a     */
/* faded/catalog authority can never yield a painted position, and    */
/* predicted arrivals never carry coordinates.                        */
/* ------------------------------------------------------------------ */

export type TransitEntityKind = 'TRANSIT_AUTHORITY' | 'TRANSIT_ROUTE'
  | 'TRANSIT_STOP' | 'TRANSIT_VEHICLE' | 'TRANSIT_ARRIVAL'
  | 'TRANSIT_ALERT';

export const TRANSIT_ENTITY_KINDS: TransitEntityKind[] = [
  'TRANSIT_AUTHORITY', 'TRANSIT_ROUTE', 'TRANSIT_STOP',
  'TRANSIT_VEHICLE', 'TRANSIT_ARRIVAL', 'TRANSIT_ALERT',
];

/** Field mapping every provider adapter must produce. Provider
 *  field names/branding stop at the adapter; only these cross. */
export const TRANSIT_NORMALIZATION_CONTRACT = {
  entityId: 'transit:<authorityId>:<kind>:<publicId|NO_DATA>',
  publicId: 'agency public route/stop/vehicle/trip id only',
  label: 'MTI6 label from public route/stop name, MTI6 styling',
  mode: 'one of TransitMode, else NO_DATA (never guessed)',
  routePublicName: 'public route name/number or NO_DATA',
  stopPublicName: 'public stop/station name or NO_DATA',
  truth: 'OBSERVED_POSITION | PREDICTED_ARRIVAL | SCHEDULE_ONLY '
    + '| CATALOG_ONLY | NO_DATA — downgraded without evidence',
  observedAt: 'ISO time of the observation/prediction, or NO_DATA',
  position: 'lat/lon ONLY for proven OBSERVED_POSITION on a '
    + 'wired paintable feed; stripped otherwise',
  attribution: 'operator + licence text (design law: the only '
    + 'provider branding that crosses)',
  sourceAuthorityId: 'registry id above; unknown authority refused',
  strippedAlways: ['driver', 'passenger', 'plate', 'payment',
    'account', 'phone', 'email', 'deviceId'],
  providerUiCrosses: false,
  canExecute: false,
} as const;

export interface NormalizedTransitRecord {
  entityId: string;
  entityKind: TransitEntityKind;
  authorityId: string;
  publicId: string;
  label: string;
  mode: TransitMode | typeof NO_DATA;
  routePublicName: string;
  stopPublicName: string;
  truth: TransitPositionTruth;
  observedAt: string;
  position: { lat: number; lon: number } | null;
  paintable: boolean;
  attribution: string;
  strippedFields: string[];
  design: typeof MTI6_TRANSIT_DESIGN_LAW;
  canExecute: false;
}

const FORBIDDEN = [
  'driver', 'driverName', 'driverId', 'operatorName', 'crew',
  'passenger', 'passengers', 'rider', 'plate', 'licensePlate',
  'licencePlate', 'vin', 'phone', 'phoneNumber', 'email',
  'payment', 'card', 'accountId', 'fareAccount', 'deviceId',
  'trackerId', 'imei',
] as const;

const isRec = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const MODES: string[] = ['metro', 'bus', 'tram', 'light-rail', 'BRT',
  'commuter-rail', 'regional-rail', 'ferry', 'cable-car', 'trolleybus'];
const TRUTHS: string[] = ['OBSERVED_POSITION', 'PREDICTED_ARRIVAL',
  'SCHEDULE_ONLY', 'CATALOG_ONLY', 'NO_DATA'];

const cleanStr = (v: unknown): string | null =>
  typeof v === 'string' && v.trim() ? v.trim().slice(0, 160) : null;

/** Normalize one raw provider record. Null only for an unknown
 *  authority/kind (refused, never guessed). */
export function normalizeTransitRecord(
  authorityId: string, raw: unknown, nowMs: number = Date.now(),
): NormalizedTransitRecord | null {
  const authority = transitAuthority(authorityId);
  if (!authority || !isRec(raw)) return null;
  const kind = TRANSIT_ENTITY_KINDS.includes(raw.kind as TransitEntityKind)
    ? raw.kind as TransitEntityKind : null;
  if (!kind) return null;

  const strippedFields: string[] = FORBIDDEN
    .filter(k => k in raw) as unknown as string[];
  const publicId = cleanStr(raw.publicId ?? raw.routeId ?? raw.stopId
    ?? raw.vehicleId ?? raw.tripId);
  const mode = MODES.includes(raw.mode as string)
    ? raw.mode as TransitMode : NO_DATA;
  const routePublicName = cleanStr(raw.routePublicName ?? raw.routeName);
  const stopPublicName = cleanStr(raw.stopPublicName ?? raw.stopName);
  const observedAtMs = typeof raw.observedAtMs === 'number'
    && Number.isFinite(raw.observedAtMs) ? raw.observedAtMs
    : typeof raw.observedAt === 'string'
      && Number.isFinite(Date.parse(raw.observedAt))
      ? Date.parse(raw.observedAt) : null;
  const ageSec = observedAtMs === null || !Number.isFinite(nowMs)
    ? null : (nowMs - observedAtMs) / 1000;
  const fresh = ageSec !== null && ageSec >= -60 && ageSec <= 300;

  /* Truth: claim is a ceiling, evidence decides. Only a wired
   * authority can carry live truth at all today, and only its
   * verified truth class; catalog stays CATALOG_ONLY; faded is
   * NO_DATA no matter what a raw record claims. */
  const claim = TRUTHS.includes(raw.truth as string)
    ? raw.truth as TransitPositionTruth : 'NO_DATA';
  let truth: TransitPositionTruth = 'NO_DATA';
  if (authority.status === 'catalog') truth = 'CATALOG_ONLY';
  else if (authority.status === 'wired') {
    if (claim === 'OBSERVED_POSITION' && authority.canPaintObserved
      && publicId && fresh) truth = 'OBSERVED_POSITION';
    else if (claim === 'PREDICTED_ARRIVAL'
      && authority.positionTruth === 'PREDICTED_ARRIVAL') {
      truth = 'PREDICTED_ARRIVAL';
    } else if (claim === 'SCHEDULE_ONLY') truth = 'SCHEDULE_ONLY';
  }

  const lat = typeof raw.lat === 'number' ? raw.lat : null;
  const lon = typeof raw.lon === 'number' ? raw.lon : null;
  const hasFix = lat !== null && lon !== null
    && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
  if ((lat !== null || lon !== null) && truth !== 'OBSERVED_POSITION') {
    strippedFields.push('position');
  }
  const position = hasFix && truth === 'OBSERVED_POSITION'
    ? { lat: lat as number, lon: lon as number } : null;

  return {
    entityId: `transit:${authority.id}:${kind}:${publicId ?? NO_DATA}`,
    entityKind: kind, authorityId: authority.id,
    publicId: publicId ?? NO_DATA,
    label: routePublicName ?? stopPublicName ?? authority.label,
    mode,
    routePublicName: routePublicName ?? NO_DATA,
    stopPublicName: stopPublicName ?? NO_DATA,
    truth,
    observedAt: observedAtMs === null ? NO_DATA
      : new Date(observedAtMs).toISOString(),
    position,
    paintable: truth === 'OBSERVED_POSITION' && position !== null,
    attribution: `${authority.operator} — ${authority.licence}`,
    strippedFields: [...new Set(strippedFields)],
    design: MTI6_TRANSIT_DESIGN_LAW,
    canExecute: false,
  };
}

/* ------------------------------------------------------------------ */
/* Pop-up detail panel model for one authority (MTI6 look). Every     */
/* field exists; unknown is NO_DATA / UNKNOWN, never invented.        */
/* ------------------------------------------------------------------ */

export interface TransitPanelField { key: string; label: string; value: string }
export interface TransitPanelSection {
  id: 'identity' | 'service' | 'truth' | 'source';
  label: string; fields: TransitPanelField[];
}
export interface TransitAuthorityPanel {
  authorityId: string;
  entityId: string;
  selectable: true;
  selectionAction: 'INSPECT_TRANSIT_AUTHORITY';
  bright: boolean; // wired only; faded/catalog render readable-inert
  sections: TransitPanelSection[];
  tapExplains: string;
  design: typeof MTI6_TRANSIT_DESIGN_LAW;
  canExecute: false;
}

export function transitAuthorityPanel(
  id: string,
): TransitAuthorityPanel | null {
  const a = transitAuthority(id);
  if (!a) return null;
  const f = (key: string, label: string, value: string) =>
    ({ key, label, value });
  return {
    authorityId: a.id,
    entityId: `transit:${a.id}:TRANSIT_AUTHORITY:${a.id}`,
    selectable: true, selectionAction: 'INSPECT_TRANSIT_AUTHORITY',
    bright: a.status === 'wired',
    sections: [
      { id: 'identity', label: 'Identity', fields: [
        f('label', 'Authority', a.label),
        f('operator', 'Operator', a.operator),
        f('place', 'Place', `${a.city}, ${a.country}`),
        f('region', 'Region', a.region),
      ] },
      { id: 'service', label: 'Service', fields: [
        f('modes', 'Modes (authority runs)', a.modes.join(', ')),
        f('candidateFeedKinds', 'Feed kinds to check',
          a.candidateFeedKinds.join(', ')),
        f('verifiedFeedKinds', 'Feed kinds verified',
          a.verifiedFeedKinds.length
            ? a.verifiedFeedKinds.join(', ') : NO_DATA),
      ] },
      { id: 'truth', label: 'Live truth', fields: [
        f('status', 'Status', a.status),
        f('positionTruth', 'Position truth', a.positionTruth),
        f('canPaintObserved', 'Paints observed vehicles',
          a.canPaintObserved ? 'yes' : 'no'),
        f('endpoint', 'Endpoint', a.endpoint),
        f('gatewayRef', 'Gateway', a.gatewayRef),
      ] },
      { id: 'source', label: 'Source & licence', fields: [
        f('auth', 'Auth', a.auth),
        f('licence', 'Licence', a.licence),
        f('attribution', 'Attribution', a.operator),
        f('evidence', 'Evidence', a.evidence),
      ] },
    ],
    tapExplains: a.tapStep,
    design: MTI6_TRANSIT_DESIGN_LAW,
    canExecute: false,
  };
}

/* ------------------------------------------------------------------ */
/* Validation. Empty array = every invariant below holds.             */
/* ------------------------------------------------------------------ */

export function worldRealityTransitViolations(): string[] {
  const v: string[] = [];
  const counts = transitCounts();
  if (counts.registryTotal !== 56) v.push('expected 56 registry rows');
  if (counts.authorities !== 55 || counts.indexLegs !== 1) {
    v.push('expected 55 authorities + 1 index leg');
  }
  if (new Set(TRANSIT_AUTHORITIES.map(a => a.id)).size
    !== TRANSIT_AUTHORITIES.length) v.push('authority ids not unique');
  const sum = (o: Record<string, number>) =>
    Object.values(o).reduce((x, y) => x + y, 0);
  if (sum(counts.byStatus) !== counts.registryTotal) {
    v.push('status counts do not sum to registry total');
  }
  if (sum(counts.byRegion) !== counts.registryTotal) {
    v.push('region counts do not sum to registry total');
  }
  if (sum(counts.byAuth) !== counts.registryTotal) {
    v.push('auth counts do not sum to registry total');
  }
  if (sum(counts.coverageByStatus) !== counts.coverageTotal) {
    v.push('coverage counts do not sum to coverage total');
  }
  /* Honest distribution today: 1 wired (MTA), 1 catalog (index),
   * 54 faded, 0 gap rows; auth 2 keyless, 0 keyed asserted,
   * 54 UNKNOWN; nothing paints an observed vehicle. */
  if (counts.byStatus.wired !== 1 || counts.byStatus.catalog !== 1
    || counts.byStatus.faded !== 54 || counts.byStatus.gap !== 0) {
    v.push('status distribution drifted from evidenced 1/1/54/0');
  }
  if (counts.byAuth.keyless !== 2 || counts.byAuth.keyed !== 0
    || counts.byAuth.UNKNOWN !== 54) {
    v.push('auth distribution drifted from evidenced 2/0/54');
  }
  if (counts.canPaintObserved !== 0) {
    v.push('a row claims observed paint without a wired position feed');
  }
  if (counts.coverageByStatus.gap !== 6) {
    v.push('coverage register must keep its 6 explicit gap scopes');
  }
  if (counts.tapQueue !== 55) {
    v.push('tap queue must be 54 faded authorities + MTA Bus leg');
  }

  for (const a of TRANSIT_AUTHORITIES) {
    if (!a.country || !a.city || !a.modes.length) {
      v.push(`${a.id}: missing country/city/modes`);
    }
    if (a.endpoint !== NO_DATA) v.push(`${a.id}: endpoint invented`);
    if (a.signupByClaude !== false || a.canExecute !== false) {
      v.push(`${a.id}: signup/execute must be false`);
    }
    if (a.status === 'faded' && (!a.ownerTapQueue
      || a.positionTruth !== 'NO_DATA' || a.canPaintObserved)) {
      v.push(`${a.id}: faded row must be inert NO_DATA in tap queue`);
    }
    if (a.auth === 'UNKNOWN' && !a.licence.startsWith('UNKNOWN')) {
      v.push(`${a.id}: licence asserted while auth UNKNOWN`);
    }
    if (a.verifiedFeedKinds.length && a.status === 'faded') {
      v.push(`${a.id}: verified feed kind on a faded row`);
    }
    if (a.repoFeedId && !agencyFeed(a.repoFeedId)) {
      v.push(`${a.id}: repoFeedId not in transport-live-layers`);
    }
    const panel = transitAuthorityPanel(a.id);
    if (!panel || panel.bright !== (a.status === 'wired')
      || panel.design.providerUiCopied !== false) {
      v.push(`${a.id}: panel bright/design-law mismatch`);
    }
  }
  const mta = transitAuthority('mta-nyc');
  if (!mta || mta.status !== 'wired'
    || mta.positionTruth !== 'PREDICTED_ARRIVAL'
    || mta.gatewayRef !== 'mta.gtfsRt' || mta.canPaintObserved) {
    v.push('MTA must stay wired predicted-arrival, never painting');
  }
  const index = transitAuthority('mobility-database');
  if (!index || index.status !== 'catalog'
    || index.positionTruth !== 'CATALOG_ONLY') {
    v.push('Mobility Database must stay catalog-only');
  }
  for (const item of TRANSIT_TAP_QUEUE) {
    if (item.signupByClaude !== false || item.canExecute !== false
      || item.steps.length !== 4) v.push(`${item.id}: bad tap item`);
    if (!transitAuthority(item.authorityId)) {
      v.push(`${item.id}: tap item for unknown authority`);
    }
  }
  /* Coverage: every authority appears in exactly one place row. */
  const covered = transitCoverageRegister()
    .flatMap(r => r.authorityIds);
  if (covered.length !== 55 || new Set(covered).size !== 55) {
    v.push('coverage register does not cover each authority once');
  }
  /* Normalization honesty probes. */
  const now = 2_000_000;
  const fadedClaim = normalizeTransitRecord('tfl', {
    kind: 'TRANSIT_VEHICLE', vehicleId: 'V1', mode: 'bus',
    truth: 'OBSERVED_POSITION', observedAtMs: now - 10_000,
    lat: 51.5, lon: -0.12, driverName: 'SECRET DRIVER',
    plate: 'SECRETPLATE',
  }, now);
  if (!fadedClaim || fadedClaim.truth !== 'NO_DATA'
    || fadedClaim.paintable || fadedClaim.position !== null
    || JSON.stringify(fadedClaim).includes('SECRET')) {
    v.push('faded authority yielded a painted/private record');
  }
  const mtaArrival = normalizeTransitRecord('mta-nyc', {
    kind: 'TRANSIT_ARRIVAL', tripId: 'T1', mode: 'metro',
    routeName: 'A', stopName: 'Example St',
    truth: 'PREDICTED_ARRIVAL', observedAtMs: now - 10_000,
    lat: 40.7, lon: -74,
  }, now);
  if (!mtaArrival || mtaArrival.truth !== 'PREDICTED_ARRIVAL'
    || mtaArrival.position !== null || mtaArrival.paintable) {
    v.push('MTA predicted arrival gained a position');
  }
  const catalogClaim = normalizeTransitRecord('mobility-database', {
    kind: 'TRANSIT_ROUTE', routeId: 'R1', truth: 'OBSERVED_POSITION',
    observedAtMs: now - 10_000, lat: 1, lon: 2,
  }, now);
  if (!catalogClaim || catalogClaim.truth !== 'CATALOG_ONLY'
    || catalogClaim.paintable) v.push('catalog row painted');
  if (normalizeTransitRecord('nope', { kind: 'TRANSIT_STOP' }, now)
    !== null) v.push('unknown authority not refused');
  if (MTI6_TRANSIT_DESIGN_LAW.providerBrandingBeyondAttribution
    !== false || CAN_EXECUTE !== false) v.push('design law drifted');
  return v;
}
