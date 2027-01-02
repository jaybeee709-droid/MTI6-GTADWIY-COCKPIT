/* Lane F all-sources NYC (2027-01-02): NYC / Union Square mapped
 * onto the EXISTING registries — NO parallel registry, no new
 * provider rows, nothing fetched/signed up/keyed. Each class row
 * names its home file + export, the home partition (derived live
 * where the home module is type-strip importable, otherwise the
 * recorded partition, cross-checked against home source text by
 * scripts/nyc-source-classes-test.mjs), the NYC-applicable
 * wired/catalog/faded/gap counts (UNKNOWN where the home registry
 * carries no NYC tag — never invented, never zero-for-absence),
 * its Universal Connector auth class A-G, keyless wire label,
 * keyed owner-tap queue entry, blocked label, and a
 * capability-compatible fallback ending NO_DATA (never another
 * location's camera/feed substituted for NYC).
 * Blocked: NYCDOT BLOCKED_AGREEMENT (unsigned, 2026-12-18) and
 * 511NY BLOCKED_APPROVAL (submitted, do NOT re-apply) — ingest 0.
 * Execution DISABLED. */
import {
  AUTH_CLASSES, CONNECTOR_PROFILES, universalConnectorCounts,
  type AuthClass,
} from './universal-connector-registry.ts';
import {
  GATEWAY_ACTION_CENSUS, GATEWAY_CENSUS_COUNTS,
} from './gateway-action-census.ts';
import { globalDatabaseCounts } from './global-databases.ts';
import { globalDbCounts } from './global-database-categories.ts';
import {
  MOBILITY_CATALOG_CSV, MOBILITY_TOKEN_ENV,
} from './lanes9-12-mobility.ts';
import { WORLD_REALITY_SOURCES } from './world-reality-sources.ts';
import { CAMERA_TRAFFIC_APPROVALS } from './guardian-approvals.ts';
import { PROPERTY_PARTITION_20270101 } from './property-catalog-rows-20270101.ts';
import { EXTERIOR_PLATFORMS } from './exterior-town-fill.ts';
import { REAL_STORES } from './store-ordering.ts';
import { nycWholeCoverageCounts } from './nyc-whole-coverage.ts';

export const NYC_SOURCE_CLASSES_EXECUTION = 'DISABLED' as const;
export const nycSourceClassesCanExecute = (): false => false;
export const NYC_SOURCE_CLASSES_DATE = '2027-01-02' as const;
export const NYC_SOURCE_NODE =
  'usa:new-york:new-york-city:manhattan:union-square-14th-st' as const;

export type Count = number | 'UNKNOWN';
export interface NycCounts {
  wired: Count; catalog: Count; faded: Count; gap: Count;
}
export interface NycSourceClass {
  id: string;
  label: string;
  /** Existing home registry — this module adds no parallel rows. */
  home: string;
  homeExport: string;
  /** Universal Connector auth class (src/universal-connector-registry.ts). */
  authClass: AuthClass | 'MIXED_A_G';
  /** Home partition parts; sum must equal globalTotal. Series that
   *  must never be summed together stay separate rows/notes. */
  globalParts: [string, number][];
  globalTotal: number;
  globalSeries: string;
  nycApplicability:
    | 'DIRECT_NYC' | 'GLOBAL_COVERS_NYC' | 'GLOBAL_NYC_UNMEASURED';
  /** NYC-applicable wired/catalog/faded/gap; UNKNOWN = untagged. */
  nyc: NycCounts;
  nycNote: string;
  /** Keyless wire truth label; never LIVE without dated evidence. */
  keylessWire: string;
  /** Keyed/partner/paid owner-tap queue entry, or null. */
  tapQueue: string | null;
  /** Blocked label (agreement/approval/do-not-get), or null. */
  blocked: string | null;
  /** Capability-compatible fallback, always ends NO_DATA. */
  fallback: string[];
  evidence: string;
  canExecute: false;
}
const R = (r: Omit<NycSourceClass, 'canExecute'>): NycSourceClass =>
  ({ ...r, canExecute: false });

const uc = universalConnectorCounts();
const gw = GATEWAY_CENSUS_COUNTS;
const db = globalDatabaseCounts();
const dbc = globalDbCounts();
const whole = nycWholeCoverageCounts();
const fam = (f: string) => GATEWAY_ACTION_CENSUS.find((x) => x.family === f);
const wrs = (id: string) => WORLD_REALITY_SOURCES.find((s) => s.id === id);
const approval = (id: string) =>
  CAMERA_TRAFFIC_APPROVALS.find((a) => a.id === id);
const store = (id: string) => REAL_STORES.find((s) => s.id === id);
const prop = PROPERTY_PARTITION_20270101;

export const NYC_SOURCE_CLASSES: NycSourceClass[] = [
  R({ id: 'provider-seed-2100', label: 'Provider seed 2,100',
    home: 'src/provider-registry-2100.ts', homeExport: 'PROVIDER_REGISTRY_SEED / providerRegistryCounts',
    authClass: 'MIXED_A_G',
    globalParts: [['wired', 89], ['catalog', 791], ['faded', 131],
      ['discovered-faded-inert', 1084], ['avoid', 5]],
    globalTotal: 2100,
    globalSeries: 'Recorded partition (base 1016 + discovered 1084 = 2100, shortfall 0; surplus 382 beyond target sequenced to tap queue, never summed in). Home module not type-strip importable here (extensionless deep imports); test cross-checks src/cycle4-seed-merge-20270102.ts text.',
    nycApplicability: 'GLOBAL_NYC_UNMEASURED',
    nyc: { wired: 'UNKNOWN', catalog: 'UNKNOWN', faded: 'UNKNOWN', gap: 'UNKNOWN' },
    nycNote: 'Seed rows carry lane/freeAccess, no NYC tag: NYC-applicable subset UNKNOWN until a place tag exists. DISCOVERED stays faded/inert, never wired/catalog inflation.',
    keylessWire: 'KEYLESS_ROWS_WIRE_BY_CLASS_A_DATED_PROBE_OWED_PER_ROW',
    tapQueue: 'B/C discovered rows: owner tap one by one (698 sequenced incl. surplus); no signup by Muse',
    blocked: null,
    fallback: ['next provider in same fallbackGroup', 'NO_DATA'],
    evidence: 'src/provider-registry-2100.ts PROVIDER_TARGET=2100; src/cycle4-seed-merge-20270102.ts parts 89+791+131+1084+5',
    }),
  R({ id: 'universal-connector', label: 'Universal Connector (auth A-G, fallback)',
    home: 'src/universal-connector-registry.ts', homeExport: 'AUTH_CLASSES / CONNECTOR_PROFILES',
    authClass: 'MIXED_A_G',
    globalParts: [['bright-connected-measured', uc.bright],
      ['faded', uc.faded]],
    globalTotal: uc.profiles,
    globalSeries: `Derived live: ${uc.families} families, ${uc.categories} categories, auth ${AUTH_CLASSES.map((a) => a.id).join('')} (${AUTH_CLASSES.map((a) => `${a.id}=${a.label}`).join('; ')}), already-in ${uc.alreadyIn} (no rebuild).`,
    nycApplicability: 'DIRECT_NYC',
    nyc: { wired: 0, catalog: 1, faded: 0, gap: 0 },
    nycNote: `One NYC profile: nyc-open-data auth A status ${CONNECTOR_PROFILES.find((p) => p.id === 'nyc-open-data')?.status} (catalog/faded-by-design here; gateway leg tested dated — see nyc-open-data-socrata drift note). Bright NYC profiles honestly 0 in this registry.`,
    keylessWire: 'AUTH_A_KEYLESS_WIRE_DATED_PROBE; F_REPO_NEVER_LIVE_DATA; G_MANUAL_IMPORT',
    tapQueue: 'Auth B free-key / C OAuth / D paid-ruling / E device rows: owner tap only, env NAME in registry, value never in code/chat',
    blocked: null,
    fallback: ['distinct capability-compatible provider', 'official link-out', 'NO_DATA'],
    evidence: 'universalConnectorCounts() derived; fallbacks required per profile, 429 = hard stop then one distinct fallback',
    }),
  R({ id: 'gateway', label: 'Gateway actions/families',
    home: 'src/gateway-action-census.ts', homeExport: 'GATEWAY_ACTION_CENSUS / GATEWAY_CENSUS_COUNTS',
    authClass: 'MIXED_A_G',
    globalParts: [['keyless-or-internal-families', gw.keylessOrInternalFamilies],
      ['keyed-families', gw.keyedFamilies]],
    globalTotal: gw.families,
    globalSeries: `Derived live: ${gw.actions} actions / ${gw.families} families, read-only ${gw.readOnlyFamilies}, probe-defined ${gw.probeDefinedFamilies}, signup-queued ${gw.signupQueuedFamilies}, orphans ${gw.orphans}.`,
    nycApplicability: 'DIRECT_NYC',
    nyc: { wired: 3, catalog: 1, faded: 3, gap: 0 },
    nycNote: `NYC-applicable actions: wired ${fam('nyc')?.actions[0]} + ${fam('mta')?.actions[0]} + ${fam('flights')?.actions[0]} (keyless); catalog ${fam('opensky')?.actions[0]} (502 dated); faded cameras.nyc (blocked) + transit.stopsNear/departures (keyed Transitland, env NAME only). Other ${ (fam('cameras')?.actions.length ?? 0) - 1 } cameras.* actions are other places, never NYC substitutes.`,
    keylessWire: 'KEYLESS_FAMILIES_WIRED_ROUTE_LABELS_DATED_OR_UNTESTED_PER_FAMILY',
    tapQueue: 'Keyed families: owner key via secure box to Netlify env NAME, then dated probe; stored is not connected',
    blocked: 'cameras.nyc BLOCKED_AGREEMENT (see camera-media)',
    fallback: ['keyless sibling leg where capability matches', 'NO_DATA'],
    evidence: 'GATEWAY_CENSUS_COUNTS derived live (229/160 at this head)',
    }),
  R({ id: 'mobility-catalog', label: 'Mobility Database (GTFS catalog)',
    home: 'src/lanes9-12-mobility.ts', homeExport: 'triageMobilityCsv / mobilityApiPlan',
    authClass: 'A',
    globalParts: [['catalog-csv-keyless', 1], ['hosted-api-token-plan', 1]],
    globalTotal: 2,
    globalSeries: `Catalog CSV keyless (${MOBILITY_CATALOG_CSV}); hosted API plan-only, refresh token env NAME ${MOBILITY_TOKEN_ENV}. Per-feed verdicts READY_KEYLESS / NEEDS_AGENCY_KEY / NEEDS_LICENCE_REVIEW / INACTIVE / NO_PRODUCER_URL / DUPLICATE.`,
    nycApplicability: 'GLOBAL_COVERS_NYC',
    nyc: { wired: 0, catalog: 1, faded: 0, gap: 'UNKNOWN' },
    nycNote: 'Catalog covers NYC agency feeds by discovery only; NYC feed count UNKNOWN until the CSV is lawfully triaged (not fetched here). A catalog row is never a schedule/arrival/position; CC0 metadata is not a feed licence.',
    keylessWire: 'KEYLESS_CATALOG_CSV_TRIAGE_ONLY_NOT_WIRED',
    tapQueue: 'Optional hosted-API free account: owner tap; agency-key feeds: producer credential by owner tap',
    blocked: null,
    fallback: ['agency feed itself after licence triage', 'NO_DATA'],
    evidence: 'src/transport-live-layers.ts mobility-database KEYLESS_CATALOG/CATALOG_ONLY; src/world-reality-sources.ts mobility-database catalog',
    }),
  R({ id: 'mta', label: 'MTA subway/bus (NYC transit)',
    home: 'src/world-reality-sources.ts + src/mta-arrivals.ts + gateway mta.gtfsRt',
    homeExport: 'WORLD_REALITY_SOURCES[mta]',
    authClass: 'A',
    globalParts: [['rail-gtfs-rt-predicted-wired', 1], ['bus-faded-tap-queue', 1]],
    globalTotal: 2,
    globalSeries: 'NYC-region only, never global transit.',
    nycApplicability: 'DIRECT_NYC',
    nyc: { wired: 1, catalog: 0, faded: 1, gap: 0 },
    nycNote: 'Union Square: L N Q R W 4 5 6 predicted-route wired, board NO_DATA until bytes surfaced + dated probe (positions dropped, never LIVE, never a vehicle on a map); 11 buses M14A/M14D/M1/M2/M3/M5/M7/M9/M101/M102/M103 faded tap-queue (src/nyc-union-square.ts).',
    keylessWire: 'KEYLESS_WIRED_PREDICTED_ONLY_FEED_BYTES_CONNECTION_TESTED_2026-12-27',
    tapQueue: 'MTA Bus: owner tap verify keyless path or bus key via secure box, then dated probe',
    blocked: null,
    fallback: ['Mobility Database agency-feed discovery', 'official mta.info link-out', 'NO_DATA'],
    evidence: `world-reality mta status=${wrs('mta')?.status}; gateway mta actions=${fam('mta')?.actions.join(',')} keyed=${fam('mta')?.keyEnvNames.length}`,
    }),
  R({ id: 'opensky', label: 'OpenSky Network (aircraft)',
    home: 'src/world-reality-sources.ts + gateway opensky.states',
    homeExport: 'WORLD_REALITY_SOURCES[opensky]',
    authClass: 'A',
    globalParts: [['keyless-anonymous-catalog', 1]],
    globalTotal: 1,
    globalSeries: 'Global receiver coverage with holes; anonymous quota small; research/personal terms.',
    nycApplicability: 'GLOBAL_COVERS_NYC',
    nyc: { wired: 0, catalog: 1, faded: 0, gap: 0 },
    nycNote: 'NYC airspace covered in principle, UNMEASURED at Union Square; gateway probe 502 UPSTREAM_ERROR 2026-12-27 not retried. adsb.lol flights.nearby carries wired planes (CONNECTION_TESTED 2026-12-27).',
    keylessWire: 'KEYLESS_CATALOG_ANONYMOUS_502_DATED_NOT_RETRIED',
    tapQueue: 'Optional registered quota: owner tap only; 429 is a hard stop',
    blocked: null,
    fallback: ['adsb.lol flights.nearby (keyless wired)', 'NO_DATA'],
    evidence: `world-reality opensky status=${wrs('opensky')?.status}; gateway opensky keyed=${fam('opensky')?.keyEnvNames.length}`,
    }),
  R({ id: 'marinetraffic', label: 'MarineTraffic (AIS ships)',
    home: 'src/world-reality-sources.ts + src/global-databases.ts ships',
    homeExport: 'WORLD_REALITY_SOURCES[marinetraffic]',
    authClass: 'D',
    globalParts: [['faded-paid', 1]],
    globalTotal: 1,
    globalSeries: 'Global AIS where reported; licence UNKNOWN in repo.',
    nycApplicability: 'GLOBAL_COVERS_NYC',
    nyc: { wired: 0, catalog: 0, faded: 1, gap: 0 },
    nycNote: 'NYC harbor AIS would be covered only if ruled in; today faded/inert, zero painted ships, public MMSI only ever (no crew/person data).',
    keylessWire: 'NO_KEYLESS_WIRE_PAID_TIERS',
    tapQueue: 'Owner tap #58 [PAID_RULING]: ruling naming provider + ceiling + licence read, then owner signup/key secure box, dated probe',
    blocked: null,
    fallback: ['Digitraffic AIS (Finland/Baltic only, labelled, never NYC)', 'NO_DATA'],
    evidence: `world-reality marinetraffic status=${wrs('marinetraffic')?.status} tapQueue=${wrs('marinetraffic')?.ownerTapQueue}`,
    }),
  R({ id: 'vesselfinder', label: 'VesselFinder (AIS ships)',
    home: 'src/world-reality-sources.ts',
    homeExport: 'WORLD_REALITY_SOURCES[vesselfinder]',
    authClass: 'D',
    globalParts: [['faded-discovered', 1]],
    globalTotal: 1,
    globalSeries: 'DISCOVERED only (no row in databases/checklist/transport at c4fbd33); coverage/licence UNKNOWN.',
    nycApplicability: 'GLOBAL_NYC_UNMEASURED',
    nyc: { wired: 0, catalog: 0, faded: 1, gap: 0 },
    nycNote: 'NYC applicability UNMEASURED; faded/inert until terms/price read + owner ruling. Never a MarineTraffic substitute claim.',
    keylessWire: 'NO_KEYLESS_WIRE_KEYED_PAID_CLASS_ASSUMED_FOR_SAFETY',
    tapQueue: 'Owner tap queue: terms/licence + price first, ruling naming provider + ceiling, owner signup/key, dated probe',
    blocked: null,
    fallback: ['NO_DATA'],
    evidence: `world-reality vesselfinder status=${wrs('vesselfinder')?.status}`,
    }),
  R({ id: 'google-places', label: 'Google Places (POI)',
    home: 'src/world-reality-sources.ts + src/gps-providers.ts',
    homeExport: 'WORLD_REALITY_SOURCES[google-places]',
    authClass: 'D',
    globalParts: [['do-not-get-avoid', 1]],
    globalTotal: 1,
    globalSeries: 'Billing/card gate; licence/caching UNKNOWN in repo.',
    nycApplicability: 'GLOBAL_COVERS_NYC',
    nyc: { wired: 0, catalog: 0, faded: 0, gap: 1 },
    nycNote: 'Gap by ruling, not by absence: AVOID row stands for NYC places; Union Square places use official link-outs + enterable categories, facts NO_DATA in-app.',
    keylessWire: 'NO_KEYLESS_WIRE_BILLING_GATE',
    tapQueue: null,
    blocked: 'DO_NOT_GET_AVOID_BILLING_CARD_GATE',
    fallback: ['OpenStreetMap/Nominatim/Overpass keyless (databases geography WIRED)', 'official place link-out', 'NO_DATA'],
    evidence: `world-reality google-places status=${wrs('google-places')?.status} tapQueue=${wrs('google-places')?.ownerTapQueue}`,
    }),
  R({ id: 'uber', label: 'Uber (Direct partner + Eats link-out)',
    home: 'src/world-reality-sources.ts + src/store-ordering.ts',
    homeExport: 'WORLD_REALITY_SOURCES[uber-direct] / REAL_STORES[uber-eats]',
    authClass: 'C',
    globalParts: [['uber-direct-faded-partner', 1], ['uber-eats-store-not-connected', 1]],
    globalTotal: 2,
    globalSeries: 'Partner API is merchant-own-orders only, never a public courier/driver feed.',
    nycApplicability: 'GLOBAL_COVERS_NYC',
    nyc: { wired: 0, catalog: 1, faded: 1, gap: 0 },
    nycNote: `Union Square: Uber Eats official link-out only (state ${store('uber-eats')?.state}, delivery CHECK_OFFICIAL_SITE); Uber Direct faded prepare-only seam. No dispatch/order/tracking from MTI6.`,
    keylessWire: 'NO_KEYLESS_WIRE_PARTNER_CREDENTIALS',
    tapQueue: 'Owner partner approval/signup via secure box only if a merchant use case is ruled in; execution stays DISABLED',
    blocked: null,
    fallback: ['official ubereats.com link-out', 'NO_DATA'],
    evidence: `world-reality uber-direct status=${wrs('uber-direct')?.status}; store-ordering uber-eats NOT_CONNECTED`,
    }),
  R({ id: 'doordash', label: 'DoorDash (Drive partner + store link-out)',
    home: 'src/world-reality-sources.ts + src/store-ordering.ts',
    homeExport: 'WORLD_REALITY_SOURCES[doordash-drive] / REAL_STORES[doordash]',
    authClass: 'C',
    globalParts: [['doordash-drive-faded-partner', 1], ['doordash-store-not-connected', 1]],
    globalTotal: 2,
    globalSeries: 'Partner white-label delivery is merchant-own-orders only, never public courier tracking.',
    nycApplicability: 'GLOBAL_COVERS_NYC',
    nyc: { wired: 0, catalog: 1, faded: 1, gap: 0 },
    nycNote: `Union Square: DoorDash official link-out only (state ${store('doordash')?.state}); Drive faded prepare-only. Cart prepared in MTI6, owner approves/pays on official site.`,
    keylessWire: 'NO_KEYLESS_WIRE_PARTNER_CREDENTIALS',
    tapQueue: 'Owner partner approval/signup via secure box only if a merchant use case is ruled in; execution stays DISABLED',
    blocked: null,
    fallback: ['official doordash.com link-out', 'NO_DATA'],
    evidence: `world-reality doordash-drive status=${wrs('doordash-drive')?.status}; store-ordering doordash NOT_CONNECTED`,
    }),
  R({ id: 'property-platforms', label: 'Property platforms',
    home: 'src/property-platforms.ts + src/property-catalog-rows-20270101.ts + src/exterior-town-fill.ts',
    homeExport: 'propertyPlatformCounts / PROPERTY_PARTITION_20270101 / EXTERIOR_PLATFORMS',
    authClass: 'G',
    globalParts: [['wired', prop.before.wired], ['catalog', prop.before.catalog],
      ['faded', prop.before.faded], ['gap', prop.before.gap]],
    globalTotal: prop.before.total,
    globalSeries: `Base partition ${prop.before.total} recorded; fold to ${prop.after.total} (catalog ${prop.after.catalog}, gap ${prop.after.gap}) still owed in property-platforms (Saint Lucia unmapped there) — two series never summed. Exterior hunt platforms derived: ${EXTERIOR_PLATFORMS.length}.`,
    nycApplicability: 'DIRECT_NYC',
    nyc: { wired: 0, catalog: 7, faded: 0, gap: 0 },
    nycNote: 'Union Square US set: Trulia/HotPads/Zillow/Redfin/Realtor/Rentals.com/Apartments.com official link-out catalog; listings/prices/photos NO_DATA in MTI6, search typed on official site. Wired honestly 0 (no licensed feed).',
    keylessWire: 'NO_KEYLESS_FEED_OFFICIAL_LINK_OUT_ONLY_NO_SCRAPING',
    tapQueue: 'Keyed/partner platforms faded: owner ruling + contract/key tap + dated probe before any wiring',
    blocked: null,
    fallback: ['bot-built labelled reconstruction (floor plan, confidence capped)', 'NO_DATA'],
    evidence: 'PROPERTY_PARTITION_20270101.before derived; EXTERIOR_PLATFORMS derived; src/nyc-union-square.ts US_PLATFORM_IDS 7',
    }),
  R({ id: 'camera-media', label: 'Cameras / pics / live feeds',
    home: 'src/world-camera-registry.ts + src/cameras-pics-livefeeds.ts + src/world-camera-engine.ts + src/guardian-approvals.ts',
    homeExport: 'WORLD_CAMERA_REGISTRY / camerasPicsLiveFeedsCounts / WORLD_TRAFFIC_COVERAGE_179 / CAMERA_TRAFFIC_APPROVALS',
    authClass: 'MIXED_A_G',
    globalParts: [['wired-countries', 12], ['catalog-countries', 28],
      ['faded-countries', 10], ['gap-countries', 129]],
    globalTotal: 179,
    globalSeries: 'Recorded 179-country traffic series in this worktree (whole-world NOT done); home modules not type-strip importable here, test cross-checks source text. 12 subject categories; still is never live video.',
    nycApplicability: 'DIRECT_NYC',
    nyc: { wired: 0, catalog: 1, faded: 2, gap: 2 },
    nycNote: `Union Square media: EarthCam catalog link-out UNMEASURED (embed paid licence); NYCDOT faded ${approval('nycdot-cameras')?.approval} canIngest=${approval('nycdot-cameras')?.canIngest}; 511NY faded ${approval('511ny')?.approval} doNotReapply=${approval('511ny')?.doNotReapply} canIngest=${approval('511ny')?.canIngest}; pics/videos NO_DATA gap. Whole-NYC blocked camera rows ${whole.rowsByState.BLOCKED}, ingest ${whole.cameraIngest}.`,
    keylessWire: 'KEYLESS_DOT_LEGS_ELSEWHERE_NEVER_NYC_SUBSTITUTE; NYC_INGEST_0',
    tapQueue: null,
    blocked: 'NYCDOT BLOCKED_AGREEMENT + 511NY BLOCKED_APPROVAL_DO_NOT_REAPPLY',
    fallback: ['EarthCam official link-out', 'NO_DATA'],
    evidence: 'guardian-approvals CAMERA_TRAFFIC_APPROVALS derived; src/nyc-union-square.ts media rows; src/nyc-whole-coverage.ts blocked rows derived',
    }),
  R({ id: 'databases-22', label: 'Global databases (22 categories)',
    home: 'src/global-databases.ts + src/global-database-categories.ts',
    homeExport: 'globalDatabaseCounts / globalDbCounts',
    authClass: 'MIXED_A_G',
    globalParts: [['wired', db.totals.WIRED], ['catalog', db.totals.CATALOG],
      ['faded', db.totals.FADED], ['gap', db.totals.GAP]],
    globalTotal: db.rows,
    globalSeries: `Derived live: ${db.categories} categories / ${db.rows} database rows, tap queue ${db.tapQueue}. Category series separate, never summed: ${dbc.categories} categories / ${dbc.sources} sources (wired ${dbc.byStatus.WIRED}, faded ${dbc.byStatus.FADED}, discovered ${dbc.byStatus.DISCOVERED}, catalog ${dbc.byStatus.CATALOG}, do-not-get ${dbc.byStatus.DO_NOT_GET}).`,
    nycApplicability: 'GLOBAL_COVERS_NYC',
    nyc: { wired: 'UNKNOWN', catalog: 'UNKNOWN', faded: 'UNKNOWN', gap: 'UNKNOWN' },
    nycNote: 'NYC rows exist inside categories (government-open-data Socrata catalog, transport-gtfs MTA wired, cameras NYCDOT in DOT row) but no NYC tag/count in either registry: subset UNKNOWN, per-class rows above carry the NYC truth.',
    keylessWire: 'KEYLESS_ROWS_WIRED_ONLY_WITH_REPO_EVIDENCE; METADATA_NEVER_OBSERVATIONS',
    tapQueue: `Faded keyed/paid rows: owner tap queue (${db.tapQueue} in database series), one by one`,
    blocked: null,
    fallback: ['next source in same category', 'NO_DATA'],
    evidence: 'globalDatabaseCounts() + globalDbCounts() derived live',
    }),
  R({ id: 'nyc-open-data-socrata', label: 'NYC Open Data / Socrata',
    home: 'src/gateway-action-census.ts (nyc.socrata) + src/universal-connector-registry.ts nyc-open-data + src/fifty-b-lane14-nyc-socrata.ts',
    homeExport: 'GATEWAY_ACTION_CENSUS[nyc]',
    authClass: 'A',
    globalParts: [['gateway-keyless-action', 1]],
    globalTotal: 1,
    globalSeries: 'NYC datasets, vintage + licence per dataset (unstated = hold).',
    nycApplicability: 'DIRECT_NYC',
    nyc: { wired: 1, catalog: 0, faded: 0, gap: 0 },
    nycNote: 'Keyless anonymous gateway leg CONNECTION_TESTED dated 2026-12-27 on Deploy Preview, not LIVE/STAR-authorized, not remeasured here. Drift: Universal Connector profile still CATALOG_ONLY/UNMEASURED (Lane C audit) — integrator reconciles, this lane does not edit shared registries.',
    keylessWire: 'KEYLESS_WIRED_CONNECTION_TESTED_DATED_2026-12-27_NOT_LIVE',
    tapQueue: 'Optional Socrata app token: owner tap only if rate limits require; anonymous leg stands',
    blocked: null,
    fallback: ['official opendata.cityofnewyork.us link-out', 'NO_DATA'],
    evidence: `gateway nyc provider=${fam('nyc')?.provider} keyed=${fam('nyc')?.keyEnvNames.length}; census extraSteps dated test`,
    }),
  R({ id: 'union-square-node', label: 'Union Square / 14th St deep node',
    home: 'src/nyc-union-square.ts',
    homeExport: 'NYC_UNION_SQUARE_ROWS / nycUnionSquareCounts',
    authClass: 'MIXED_A_G',
    globalParts: [['wired', 10], ['catalog', 24], ['faded', 14], ['gap', 5]],
    globalTotal: 53,
    globalSeries: 'Recorded node partition (Lane D); home module not type-strip importable here (mta-arrivals parameter properties), test cross-checks node id + sections in source text.',
    nycApplicability: 'DIRECT_NYC',
    nyc: { wired: 10, catalog: 24, faded: 14, gap: 5 },
    nycNote: 'Node usa:new-york:new-york-city:manhattan:union-square-14th-st, catalog centroid approx labelled, VERIFIED 0, connected/live 0. This class is the node view over the classes above, never summed with them.',
    keylessWire: 'WIRED_ROWS_ARE_ROUTE_LABELS_PREDICTED_OR_DATED_ELSEWHERE_UNMEASURED_AT_NODE',
    tapQueue: 'Bus + keyed rows faded tap-queue as in mta/property classes',
    blocked: 'NYCDOT BLOCKED_AGREEMENT + 511NY BLOCKED_APPROVAL (media rows)',
    fallback: ['official link-out per row', 'NO_DATA'],
    evidence: 'src/nyc-union-square.ts Lane D counts 10+24+14+5=53',
    }),
  R({ id: 'whole-nyc-coverage', label: 'Whole NYC coverage (5 boroughs + Harlem)',
    home: 'src/nyc-whole-coverage.ts',
    homeExport: 'NYC_NODES / nycWholeCoverageCounts',
    authClass: 'MIXED_A_G',
    globalParts: [['catalog', whole.rowsByState.CATALOG],
      ['faded', whole.rowsByState.FADED], ['gap', whole.rowsByState.GAP],
      ['blocked', whole.rowsByState.BLOCKED]],
    globalTotal: whole.coverageRows,
    globalSeries: `Derived live: ${whole.nodes} nodes (${whole.boroughs} boroughs + ${whole.neighbourhoods} neighbourhood), photos catalog ${whole.photosCatalog}, pins ${whole.pinsCatalog}, streams near ${whole.streamsNearAssigned}, Harlem centroid UNKNOWN gap.`,
    nycApplicability: 'DIRECT_NYC',
    nyc: { wired: 0, catalog: whole.rowsByState.CATALOG,
      faded: whole.rowsByState.FADED, gap: whole.rowsByState.GAP },
    nycNote: `Blocked camera rows ${whole.rowsByState.BLOCKED} counted outside wired/catalog/faded/gap here (ingest ${whole.cameraIngest}); real-world town counts UNKNOWN, catalog counts are repo rows only.`,
    keylessWire: 'CATALOG_DERIVED_NO_FETCH; WEATHER_FADED; TRANSIT_PREDICTED',
    tapQueue: 'MTA bus + weather keyed legs per mta class',
    blocked: 'NYCDOT + 511NY blocked per node (6 rows), ingest 0',
    fallback: ['borough catalog rows', 'NO_DATA'],
    evidence: 'nycWholeCoverageCounts() derived live',
    }),
];

export const nycSourceClass = (id: string): NycSourceClass | null =>
  NYC_SOURCE_CLASSES.find((c) => c.id === id) ?? null;

/** Keyed/partner/paid owner-tap queue, derived — inert, no signup. */
export const nycTapQueue = (): { id: string; tap: string }[] =>
  NYC_SOURCE_CLASSES.filter((c) => c.tapQueue)
    .map((c) => ({ id: c.id, tap: c.tapQueue as string }));

/** Blocked classes, derived — ingest 0, never LIVE. */
export const nycBlockedClasses = (): { id: string; blocked: string }[] =>
  NYC_SOURCE_CLASSES.filter((c) => c.blocked)
    .map((c) => ({ id: c.id, blocked: c.blocked as string }));

export function nycSourceClassesCounts() {
  const sum = (k: keyof NycCounts) => {
    let n = 0; let unknown = 0;
    for (const c of NYC_SOURCE_CLASSES) {
      const v = c.nyc[k];
      if (v === 'UNKNOWN') unknown++; else n += v;
    }
    return { known: n, unknownClasses: unknown };
  };
  return {
    classes: NYC_SOURCE_CLASSES.length,
    node: NYC_SOURCE_NODE,
    /* Known NYC counts sum class views that overlap (node rows
     * re-view source classes) — a listing sum, never unique
     * sources, never summed with global partitions. */
    nycKnownListingSum: {
      wired: sum('wired'), catalog: sum('catalog'),
      faded: sum('faded'), gap: sum('gap'),
    },
    tapQueue: nycTapQueue().length,
    blocked: nycBlockedClasses().length,
    authClasses: AUTH_CLASSES.map((a) => a.id).join(''),
    gateway: { actions: gw.actions, families: gw.families },
    databases: { categories: db.categories, rows: db.rows },
    connected: 0, live: 0, cameraIngest: whole.cameraIngest,
    execution: NYC_SOURCE_CLASSES_EXECUTION,
  };
}

export function nycSourceClassesProblems(
  rows: NycSourceClass[] = NYC_SOURCE_CLASSES,
): string[] {
  const out: string[] = [];
  if (new Set(rows.map((r) => r.id)).size !== rows.length)
    out.push('class ids must be unique');
  for (const id of ['provider-seed-2100', 'universal-connector', 'gateway',
    'mobility-catalog', 'mta', 'opensky', 'marinetraffic', 'vesselfinder',
    'google-places', 'uber', 'doordash', 'property-platforms',
    'camera-media', 'databases-22', 'nyc-open-data-socrata',
    'union-square-node', 'whole-nyc-coverage'])
    if (!rows.some((r) => r.id === id)) out.push(`missing class: ${id}`);
  for (const r of rows) {
    const parts = r.globalParts.reduce((n, [, v]) => n + v, 0);
    if (parts !== r.globalTotal)
      out.push(`${r.id}: global parts ${parts} != total ${r.globalTotal}`);
    if (!r.home.startsWith('src/') || !r.homeExport || !r.evidence)
      out.push(`${r.id}: home registry + export + evidence required (no parallel)`);
    if (r.authClass !== 'MIXED_A_G'
      && !AUTH_CLASSES.some((a) => a.id === r.authClass))
      out.push(`${r.id}: auth class must be A-G or MIXED_A_G`);
    if (r.fallback[r.fallback.length - 1] !== 'NO_DATA')
      out.push(`${r.id}: fallback must end NO_DATA`);
    if (r.canExecute !== false) out.push(`${r.id}: canExecute must be false`);
    if (/\bLIVE\b/.test(r.keylessWire) && !/NOT_LIVE|NEVER/.test(r.keylessWire))
      out.push(`${r.id}: keyless wire label claims LIVE without dated evidence`);
    for (const k of ['wired', 'catalog', 'faded', 'gap'] as const) {
      const v = r.nyc[k];
      if (v !== 'UNKNOWN' && (!Number.isInteger(v) || v < 0))
        out.push(`${r.id}: nyc.${k} must be a count or UNKNOWN`);
    }
    if ((r.authClass === 'B' || r.authClass === 'C' || r.authClass === 'D')
      && r.nyc.wired !== 0 && r.nyc.wired !== 'UNKNOWN')
      out.push(`${r.id}: keyed/partner/paid class cannot claim NYC wired`);
    if (r.blocked?.includes('DO_NOT_GET') && r.tapQueue)
      out.push(`${r.id}: do-not-get must never enter tap queue`);
  }
  const cam = rows.find((r) => r.id === 'camera-media');
  if (!cam?.blocked?.includes('BLOCKED_AGREEMENT')
    || !cam.blocked.includes('BLOCKED_APPROVAL')
    || !cam.blocked.includes('DO_NOT_REAPPLY') || cam.nyc.wired !== 0)
    out.push('camera-media: NYCDOT/511NY blocked, no re-apply, wired 0');
  if (approval('nycdot-cameras')?.canIngest !== false
    || approval('511ny')?.canIngest !== false
    || approval('511ny')?.doNotReapply !== true)
    out.push('guardian approvals drift: NYC cameras must stay canIngest=false');
  if (gw.actions !== 229 || gw.families !== 160)
    out.push(`gateway drift: ${gw.actions}/${gw.families} != 229/160 recorded`);
  if (db.categories !== 22 || dbc.categories !== 22)
    out.push('databases must stay 22 categories in both series');
  if (AUTH_CLASSES.map((a) => a.id).join('') !== 'ABCDEFG')
    out.push('auth classes must stay A-G exact');
  if (wrs('google-places')?.status !== 'do-not-get')
    out.push('google-places must stay do-not-get');
  if (nycSourceClassesCanExecute() !== false)
    out.push('execution must stay DISABLED');
  return out;
}

export const NYC_SOURCE_CLASSES_RULES = [
  'NO PARALLEL REGISTRY: every class names its existing home file + export; this module only maps NYC/Union Square applicability onto them.',
  'COUNTS HONEST PARTS: global partitions sum to their totals; series that must not sum (seed surplus, property 326 vs 327 fold, databases rows vs categories, node view vs source classes) stay separate and labelled.',
  'UNKNOWN NEVER ZERO: NYC subset UNKNOWN where the home registry has no NYC tag (provider seed, databases); catalog counts are repo rows, never real-world totals.',
  'AUTH A-G + FALLBACK: A keyless wire + dated probe, B free-key tap, C OAuth tap, D paid ruling, E device tap, F repo never live data, G manual import; fallback capability-compatible ending NO_DATA, never another place substituted.',
  'KEYED = FADED TAP QUEUE: MarineTraffic/VesselFinder/Uber Direct/DoorDash Drive/MTA Bus/Transitland inert until owner tap/ruling + secure-box key + dated probe; Google Places DO_NOT_GET, never queued.',
  'BLOCKED CAMERAS: NYCDOT BLOCKED_AGREEMENT unsigned, 511NY BLOCKED_APPROVAL submitted do-not-re-apply, ingest 0, never LIVE/CONNECTED; EarthCam link-out only.',
  'PREDICTED IS NOT LIVE: MTA rail predicted-only, OpenSky catalog (502 dated, adsb.lol carries), Socrata CONNECTION_TESTED dated not LIVE; execution DISABLED.',
] as const;
