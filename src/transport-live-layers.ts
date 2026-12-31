/* Transport live layers (Lane B, 2026-12-30, base 57df5d8).
 * Owner ask: selectable-only live layers for trains / buses /
 * planes / ships / taxis / ferry / company vehicles, with agency
 * feeds, real model silhouettes, route lines, honest
 * interpolation, and a detail popup — NO_DATA never invented.
 *
 * REPO-FIRST (audited at 57df5d8, reused, not rebuilt):
 * - src/vehicle-realistic-models.ts: 9 procedural silhouettes
 *   (car/truck/bus/train/motorcycle/plane/helicopter/boat/ship),
 *   classifyVehicleTruth age bands, estimatePosition dead-
 *   reckoning, planLiveAircraft (adsb.lol), planLiveShips
 *   (NOT_CONNECTED, zero fake boats). This module maps transport
 *   types onto those silhouettes; it does not redraw models.
 * - src/guardian-keyless-world.ts: MTA GTFS-RT feed plans +
 *   protobuf inspection (trip updates are PREDICTED arrivals,
 *   never live positions), OpenSky anonymous plan/parser.
 * - Gateway: flights.nearby (adsb.lol, keyless, CONNECTION_TESTED
 *   2026-12-27), mta.gtfsRt (feed bytes CONNECTION_TESTED),
 *   opensky.states (502 UPSTREAM_ERROR, not retried).
 * - src/fifty-b-lane15-digitraffic-marine.ts + hookups-full:
 *   Digitraffic AIS keyless (Finland/Baltic, CC BY 4.0) is
 *   aggregate-only / NOT_CONNECTED for vehicle paint in repo;
 *   AISStream is DEAD (shuts down 2026-12-31, DO NOT GET);
 *   AISHub / Open Waters is keyed, coverage shrinking
 *   2027-01-01 — faded tap-queue, verify before any tap.
 * - Mobility Database / Transitland: GTFS feed CATALOGS (feed
 *   discovery), never vehicle positions by themselves.
 *
 * WHAT WAS MISSING (built here): one selectable layer model over
 * all seven modes, an agency-feed catalog with keyless / catalog
 * / faded-tap access truth, type->silhouette resolution (exact
 * type class else generic labelled), route-line model (scheduled
 * shape vs observed breadcrumb, never invented), timestamped
 * interpolation between two real observations, and the popup
 * detail model. No shared/App/CSS edits; integrator wires UI.
 *
 * PRIVACY LAW: public unit ids only (fleet number, flight /
 * callsign, ICAO hex, MMSI, agency vehicle id). No person,
 * driver, passenger, plate, phone or VIN tracking — such fields
 * are stripped on ingest and can never reach the popup. Company
 * vehicles exist ONLY as an owner-authorized fleet seam
 * (NOT_CONNECTED); taxis only from an agency-published public
 * feed. CAN_EXECUTE=false. Nothing here moves a real vehicle. */
import {
  classifyVehicleTruth, estimatePosition, vehicleModel,
  type VehicleKind, type VehicleTruth,
} from './vehicle-realistic-models';

export const TRANSPORT_LIVE_CAN_EXECUTE = false as const;
export const TRANSPORT_LIVE_DATE = '2026-12-30' as const;
export const NO_DATA = 'NO_DATA' as const;

/* ------------------------------------------------------------------ */
/* Layers — selectable only. An unselected layer fetches nothing,      */
/* paints nothing, and is counted as excluded, never as zero live.    */
/* ------------------------------------------------------------------ */

export type TransportLayerId = 'trains' | 'buses' | 'planes' | 'ships'
  | 'taxis' | 'ferry' | 'company-vehicles';

export interface TransportLayer {
  id: TransportLayerId; label: string; emoji: string;
  /** Silhouette used when the exact type is unknown (labelled generic). */
  genericKind: VehicleKind;
  /** Interpolation is refused across a gap longer than this. */
  maxInterpolateGapSec: number;
  /** Dead-reckoning display cap; past it the fix is just STALE. */
  maxEstimateSec: number;
  unitIdKind: string;
  truth: string;
}

export const TRANSPORT_LAYERS: TransportLayer[] = [
  { id: 'trains', label: 'Trains', emoji: '🚆', genericKind: 'train',
    maxInterpolateGapSec: 180, maxEstimateSec: 120,
    unitIdKind: 'agency vehicle / trainset id',
    truth: 'Agency GTFS-RT vehicle positions where published; MTA subway GTFS-RT is predicted arrivals, not positions — no train painted from it.' },
  { id: 'buses', label: 'Buses', emoji: '🚌', genericKind: 'bus',
    maxInterpolateGapSec: 180, maxEstimateSec: 120,
    unitIdKind: 'agency fleet number',
    truth: 'Agency GTFS-RT vehicle positions where published; no bus feed is wired yet — faded/catalog until an agency leg is probed.' },
  { id: 'planes', label: 'Planes', emoji: '✈️', genericKind: 'plane',
    maxInterpolateGapSec: 120, maxEstimateSec: 300,
    unitIdKind: 'callsign / ICAO hex',
    truth: 'ADS-B via adsb.lol gateway flights.nearby (keyless, tap query, no polling); per-record age truth.' },
  { id: 'ships', label: 'Ships', emoji: '🚢', genericKind: 'ship',
    maxInterpolateGapSec: 900, maxEstimateSec: 600,
    unitIdKind: 'MMSI (public AIS id)',
    truth: 'AIS where a lawful leg exists; Digitraffic is Finland/Baltic aggregate-only in repo, AISStream DEAD — zero fake ships.' },
  { id: 'taxis', label: 'Taxis', emoji: '🚕', genericKind: 'car',
    maxInterpolateGapSec: 120, maxEstimateSec: 60,
    unitIdKind: 'agency-published public unit id only',
    truth: 'Only an agency-published public taxi feed may paint; no plate/driver tracking, no feed wired — faded.' },
  { id: 'ferry', label: 'Ferry', emoji: '⛴️', genericKind: 'boat',
    maxInterpolateGapSec: 600, maxEstimateSec: 300,
    unitIdKind: 'vessel name / MMSI / agency vehicle id',
    truth: 'Ferry agency GTFS-RT or AIS where published; schedule-only labelled SCHEDULED, never animated as live.' },
  { id: 'company-vehicles', label: 'Company vehicles', emoji: '🚚',
    genericKind: 'truck', maxInterpolateGapSec: 180, maxEstimateSec: 120,
    unitIdKind: 'owner-authorized fleet unit id only',
    truth: 'Owner-authorized fleet seam only, NOT_CONNECTED; never another company\'s vehicles, never a person.' },
];

export const transportLayer = (id: TransportLayerId): TransportLayer =>
  TRANSPORT_LAYERS.find(l => l.id === id)!;

/** Selection state: default NOTHING selected (selectable-only). */
export interface LayerSelection { selected: TransportLayerId[] }
export const emptySelection = (): LayerSelection => ({ selected: [] });
export function toggleLayer(sel: LayerSelection, id: TransportLayerId)
  : LayerSelection {
  return { selected: sel.selected.includes(id)
    ? sel.selected.filter(x => x !== id)
    : TRANSPORT_LAYERS.map(l => l.id).filter(x => x === id || sel.selected.includes(x)) };
}
export const isLayerSelected = (sel: LayerSelection, id: TransportLayerId)
  : boolean => sel.selected.includes(id);

/* ------------------------------------------------------------------ */
/* Agency feed catalog. Access truth per feed:                         */
/*  KEYLESS_WIRED   existing gateway leg, dated evidence in repo       */
/*  KEYLESS_CATALOG keyless source/catalog known, no dated paint leg   */
/*  FADED_TAP_QUEUE keyed / unverified — owner tap, inert until then   */
/*  DO_NOT_GET      dead/blocked — never a fallback                    */
/* A feed paints vehicles only when KEYLESS_WIRED *and* its            */
/* positionKind is OBSERVED_POSITION. Predicted/schedule/catalog       */
/* feeds can label and link, never paint a moving vehicle.             */
/* ------------------------------------------------------------------ */

export type FeedAccess = 'KEYLESS_WIRED' | 'KEYLESS_CATALOG'
  | 'FADED_TAP_QUEUE' | 'DO_NOT_GET';
export type FeedProtocol = 'GTFS-RT' | 'GTFS' | 'ADS-B' | 'AIS'
  | 'CATALOG' | 'FLEET_SEAM';
export type FeedPositionKind = 'OBSERVED_POSITION' | 'PREDICTED_ARRIVAL'
  | 'SCHEDULE_ONLY' | 'AGGREGATE_ONLY' | 'CATALOG_ONLY' | 'NONE';

export interface AgencyFeed {
  id: string; label: string; operator: string;
  layers: TransportLayerId[]; protocol: FeedProtocol;
  access: FeedAccess; positionKind: FeedPositionKind;
  coverage: string; attribution: string;
  /** Existing gateway action / plan ref, or NO_DATA — never invented. */
  gatewayRef: string;
  evidence: string;
  /** What the owner's tap does (faded) or the next honest step. */
  tapStep: string;
}

const F = (f: AgencyFeed): AgencyFeed => f;

export const AGENCY_FEEDS: AgencyFeed[] = [
  F({ id: 'adsb-lol', label: 'adsb.lol ADS-B', operator: 'adsb.lol community receivers',
    layers: ['planes'], protocol: 'ADS-B', access: 'KEYLESS_WIRED',
    positionKind: 'OBSERVED_POSITION', coverage: 'global receiver coverage, holes exist',
    attribution: 'adsb.lol — ODbL 1.0', gatewayRef: 'flights.nearby',
    evidence: 'CONNECTION_TESTED 2026-12-27 (40 aircraft rows); keyless, tap query, no polling',
    tapStep: 'None — wired. One tap = one viewport query.' }),
  F({ id: 'adsb-fi', label: 'adsb.fi ADS-B', operator: 'adsb.fi',
    layers: ['planes'], protocol: 'ADS-B', access: 'KEYLESS_CATALOG',
    positionKind: 'OBSERVED_POSITION', coverage: 'global receiver coverage',
    attribution: 'adsb.fi', gatewayRef: NO_DATA,
    evidence: 'Catalogued keyless failover in repo (gps-providers); no gateway leg, no dated probe',
    tapStep: 'Integrator: dated probe, then gateway leg; paints nothing until then.' }),
  F({ id: 'opensky', label: 'OpenSky Network', operator: 'OpenSky Network',
    layers: ['planes'], protocol: 'ADS-B', access: 'KEYLESS_CATALOG',
    positionKind: 'OBSERVED_POSITION', coverage: 'global, anonymous quota small',
    attribution: 'OpenSky Network (anonymous, credit-limited)',
    gatewayRef: 'opensky.states',
    evidence: 'Gateway probe 2026-12-27: 502 UPSTREAM_ERROR, deliberately not retried; adsb.lol carries',
    tapStep: 'One later single-bbox recheck only; 429 is a hard stop. Registered quota is an owner tap.' }),
  F({ id: 'mta-gtfs-rt', label: 'MTA GTFS-RT (subway/LIRR/Metro-North)',
    operator: 'MTA', layers: ['trains'], protocol: 'GTFS-RT',
    access: 'KEYLESS_WIRED', positionKind: 'PREDICTED_ARRIVAL',
    coverage: 'NYC subway, LIRR, Metro-North',
    attribution: 'MTA GTFS-RT (predicted arrivals, not live positions)',
    gatewayRef: 'mta.gtfsRt',
    evidence: 'Feed bytes CONNECTION_TESTED 2026-12-27; trip updates are PREDICTED',
    tapStep: 'None for arrivals. Painting trains needs a vehicle-position feed — not this one.' }),
  F({ id: 'mta-bus', label: 'MTA Bus vehicle positions', operator: 'MTA',
    layers: ['buses'], protocol: 'GTFS-RT', access: 'FADED_TAP_QUEUE',
    positionKind: 'OBSERVED_POSITION', coverage: 'NYC bus',
    attribution: 'MTA', gatewayRef: NO_DATA,
    evidence: 'Exact keyless bus path unverified in repo (guardian note) — not invented',
    tapStep: 'Owner tap: verify keyless path or sign up for the bus key (secure box), then dated probe.' }),
  F({ id: 'digitraffic-trains', label: 'Digitraffic rail (Finland)',
    operator: 'Fintraffic / Digitraffic', layers: ['trains'],
    protocol: 'GTFS-RT', access: 'KEYLESS_CATALOG',
    positionKind: 'OBSERVED_POSITION', coverage: 'Finland only',
    attribution: 'Source: Fintraffic, Digitraffic (CC BY 4.0)',
    gatewayRef: NO_DATA,
    evidence: 'Named in repo country-sources transport leg; no dated rail probe',
    tapStep: 'Integrator: dated probe of the rail leg; Finland/Baltic scope labelled, never global.' }),
  F({ id: 'sncf-gtfs-rt', label: 'SNCF GTFS-RT', operator: 'SNCF',
    layers: ['trains'], protocol: 'GTFS-RT', access: 'KEYLESS_CATALOG',
    positionKind: 'PREDICTED_ARRIVAL', coverage: 'France',
    attribution: 'SNCF (Licence Ouverte)', gatewayRef: NO_DATA,
    evidence: 'Catalogued keyless in repo (gps-providers); no dated probe',
    tapStep: 'Integrator: dated probe; predicted vs position kind confirmed from the feed itself.' }),
  F({ id: 'amtrak-gtfs', label: 'Amtrak GTFS (schedule)', operator: 'Amtrak',
    layers: ['trains'], protocol: 'GTFS', access: 'KEYLESS_CATALOG',
    positionKind: 'SCHEDULE_ONLY', coverage: 'USA',
    attribution: 'Amtrak', gatewayRef: NO_DATA,
    evidence: 'Repo: GTFS free, no live API; official schedules/fares link-out',
    tapStep: 'Schedule shape/route lines only, labelled SCHEDULED — never animated as live.' }),
  F({ id: 'tfl', label: 'TfL realtime (London)', operator: 'Transport for London',
    layers: ['trains', 'buses'], protocol: 'GTFS-RT',
    access: 'FADED_TAP_QUEUE', positionKind: 'PREDICTED_ARRIVAL',
    coverage: 'London, UK', attribution: 'TfL', gatewayRef: NO_DATA,
    evidence: 'Named in repo transport leg; key terms unverified in repo',
    tapStep: 'Owner tap: TfL API key via secure box if required, then dated probe.' }),
  F({ id: 'mobility-database', label: 'Mobility Database GTFS catalog',
    operator: 'MobilityData', layers: ['trains', 'buses', 'ferry'],
    protocol: 'CATALOG', access: 'KEYLESS_CATALOG',
    positionKind: 'CATALOG_ONLY', coverage: 'global feed index (8,204 GTFS feeds in repo note)',
    attribution: 'Mobility Database (CC0 metadata)', gatewayRef: NO_DATA,
    evidence: 'Catalog CSV/API triaged in repo (lanes9-12-mobility); a catalog row is not a position',
    tapStep: 'Use to discover an agency feed, then probe that feed itself before painting.' }),
  F({ id: 'transitland-atlas', label: 'Transitland Atlas feed index',
    operator: 'Interline / Transitland', layers: ['trains', 'buses', 'ferry'],
    protocol: 'CATALOG', access: 'KEYLESS_CATALOG',
    positionKind: 'CATALOG_ONLY', coverage: 'global feed index',
    attribution: 'Transitland Atlas', gatewayRef: NO_DATA,
    evidence: 'Atlas parser in repo (lanes13-16); discovery only',
    tapStep: 'Discovery only — the agency feed itself still needs its own probe.' }),
  F({ id: 'digitraffic-ais', label: 'Digitraffic AIS (Finland/Baltic)',
    operator: 'Fintraffic / Digitraffic', layers: ['ships', 'ferry'],
    protocol: 'AIS', access: 'KEYLESS_CATALOG',
    positionKind: 'AGGREGATE_ONLY', coverage: 'Finland/Baltic only — never global shipping',
    attribution: 'Source: Fintraffic, Digitraffic Marine (CC BY 4.0)',
    gatewayRef: NO_DATA,
    evidence: 'MQTT hookup probe-verified Dec 25 in repo; REST aggregate NOT_CONNECTED, identifiers dropped; no vehicle-paint leg',
    tapStep: 'Integrator: dated probe + public-MMSI paint decision; aggregates until then, zero painted ships.' }),
  F({ id: 'aishub-open-waters', label: 'AISHub / Open Waters',
    operator: 'AISHub', layers: ['ships', 'ferry'], protocol: 'AIS',
    access: 'FADED_TAP_QUEUE', positionKind: 'OBSERVED_POSITION',
    coverage: 'global, shrinking 2027-01-01 (repo warning)',
    attribution: 'AISHub / Open Waters', gatewayRef: NO_DATA,
    evidence: 'Keyed; licence UNKNOWN in repo; coverage shrinking — verify before any tap',
    tapStep: 'Owner tap only after licence/coverage re-verified; key via secure box.' }),
  F({ id: 'aisstream', label: 'AISStream', operator: 'AISStream',
    layers: ['ships'], protocol: 'AIS', access: 'DO_NOT_GET',
    positionKind: 'NONE', coverage: 'was global',
    attribution: 'AISStream', gatewayRef: NO_DATA,
    evidence: 'DEAD: shutting down 2026-12-31, new keys disabled (repo) — never foundation or fallback',
    tapStep: 'None. Do not get.' }),
  F({ id: 'ferry-agency-gtfs-rt', label: 'Ferry agency GTFS-RT (per agency)',
    operator: 'per ferry agency', layers: ['ferry'], protocol: 'GTFS-RT',
    access: 'FADED_TAP_QUEUE', positionKind: 'OBSERVED_POSITION',
    coverage: 'per agency (discover via Mobility Database)',
    attribution: 'per agency', gatewayRef: NO_DATA,
    evidence: 'No ferry vehicle feed wired or probed in repo — endpoint not invented',
    tapStep: 'Pick an agency from the catalog, verify its feed terms, dated probe, then paint.' }),
  F({ id: 'taxi-agency-feed', label: 'Agency-published taxi feed',
    operator: 'per city agency', layers: ['taxis'], protocol: 'GTFS-RT',
    access: 'FADED_TAP_QUEUE', positionKind: 'OBSERVED_POSITION',
    coverage: 'per city, only where an agency publishes public unit positions',
    attribution: 'per agency', gatewayRef: NO_DATA,
    evidence: 'No public taxi unit feed in repo; plate/driver tracking is refused by design',
    tapStep: 'Only an agency public-unit feed may turn this on; otherwise taxis stay faded, zero painted.' }),
  F({ id: 'owner-fleet-seam', label: 'Owner-authorized fleet seam',
    operator: 'owner\'s own fleet only', layers: ['company-vehicles'],
    protocol: 'FLEET_SEAM', access: 'FADED_TAP_QUEUE',
    positionKind: 'OBSERVED_POSITION', coverage: 'owner-authorized vehicles only',
    attribution: 'owner fleet', gatewayRef: NO_DATA,
    evidence: 'NOT_CONNECTED seam; no fleet connected, no other company tracked',
    tapStep: 'Owner connects own fleet (secure tap); unit ids only, no driver/person data.' }),
];

export const agencyFeed = (id: string): AgencyFeed | null =>
  AGENCY_FEEDS.find(f => f.id === id) ?? null;
export const feedsForLayer = (id: TransportLayerId): AgencyFeed[] =>
  AGENCY_FEEDS.filter(f => f.layers.includes(id));
/** Only a wired observed-position feed may paint a moving vehicle. */
export const feedCanPaint = (f: AgencyFeed): boolean =>
  f.access === 'KEYLESS_WIRED' && f.positionKind === 'OBSERVED_POSITION';
export const layerCanPaint = (id: TransportLayerId): boolean =>
  feedsForLayer(id).some(feedCanPaint);

/* ------------------------------------------------------------------ */
/* Silhouettes by type. Known type class -> that class's silhouette    */
/* (dims are the class's typical metres, labelled as class, not an     */
/* exact airframe/vessel measurement). Unknown type -> the layer's     */
/* generic silhouette, labelled generic with model NO_DATA.            */
/* ------------------------------------------------------------------ */

export interface Silhouette {
  label: string; baseKind: VehicleKind;
  dimsM: { length: number; width: number; height: number };
  partNames: string[];
  exactness: 'TYPE_CLASS' | 'GENERIC';
  modelLabel: string;
}

interface TypeClass { match: RegExp; label: string; kind: VehicleKind;
  dimsM: Silhouette['dimsM'] }

const TYPE_CLASSES: Record<TransportLayerId, TypeClass[]> = {
  planes: [
    { match: /^(B77|B78|A33|A34|A35|A38|B74)/i, label: 'Widebody jet', kind: 'plane', dimsM: { length: 64, width: 61, height: 18 } },
    { match: /^(B73|A31|A32|B75)/i, label: 'Narrowbody jet', kind: 'plane', dimsM: { length: 38, width: 36, height: 12 } },
    { match: /^(E17|E19|E29|CRJ|AT[47]|DH8)/i, label: 'Regional / turboprop', kind: 'plane', dimsM: { length: 32, width: 28, height: 10 } },
    { match: /helicopter|rotor/i, label: 'Helicopter', kind: 'helicopter', dimsM: { length: 13, width: 11, height: 4 } },
  ],
  trains: [
    { match: /subway|metro|heavy.?rail/i, label: 'Subway / metro train', kind: 'train', dimsM: { length: 23, width: 3, height: 3.7 } },
    { match: /light.?rail|tram|streetcar/i, label: 'Light rail / tram', kind: 'train', dimsM: { length: 29, width: 2.7, height: 3.6 } },
    { match: /high.?speed|bullet/i, label: 'High-speed train', kind: 'train', dimsM: { length: 25, width: 3.4, height: 3.7 } },
    { match: /freight|locomotive/i, label: 'Freight locomotive', kind: 'train', dimsM: { length: 22, width: 3.1, height: 4.7 } },
    { match: /commuter|regional/i, label: 'Commuter / regional train', kind: 'train', dimsM: { length: 26, width: 3, height: 4.4 } },
  ],
  buses: [
    { match: /articulated/i, label: 'Articulated bus', kind: 'bus', dimsM: { length: 18, width: 2.55, height: 3.1 } },
    { match: /coach/i, label: 'Coach bus', kind: 'bus', dimsM: { length: 13, width: 2.55, height: 3.7 } },
    { match: /mini|cutaway|shuttle/i, label: 'Minibus / shuttle', kind: 'bus', dimsM: { length: 8, width: 2.4, height: 2.9 } },
    { match: /double.?decker/i, label: 'Double-decker bus', kind: 'bus', dimsM: { length: 11, width: 2.55, height: 4.4 } },
  ],
  ships: [
    { match: /container/i, label: 'Container ship', kind: 'ship', dimsM: { length: 300, width: 48, height: 55 } },
    { match: /tanker/i, label: 'Tanker', kind: 'ship', dimsM: { length: 250, width: 44, height: 40 } },
    { match: /cargo|bulk/i, label: 'Cargo / bulk carrier', kind: 'ship', dimsM: { length: 190, width: 32, height: 38 } },
    { match: /tug/i, label: 'Tug', kind: 'boat', dimsM: { length: 30, width: 11, height: 14 } },
    { match: /fishing/i, label: 'Fishing vessel', kind: 'boat', dimsM: { length: 35, width: 9, height: 12 } },
    { match: /passenger|cruise/i, label: 'Passenger ship', kind: 'ship', dimsM: { length: 290, width: 38, height: 60 } },
  ],
  ferry: [
    { match: /catamaran|fast.?ferry/i, label: 'Catamaran fast ferry', kind: 'boat', dimsM: { length: 40, width: 12, height: 10 } },
    { match: /car.?ferry|ropax/i, label: 'Car ferry', kind: 'ship', dimsM: { length: 150, width: 24, height: 30 } },
    { match: /passenger/i, label: 'Passenger ferry', kind: 'boat', dimsM: { length: 45, width: 10, height: 12 } },
  ],
  taxis: [
    { match: /suv/i, label: 'Taxi SUV', kind: 'car', dimsM: { length: 4.7, width: 1.9, height: 1.75 } },
    { match: /van|minivan/i, label: 'Taxi van', kind: 'car', dimsM: { length: 5.1, width: 2, height: 1.9 } },
    { match: /sedan/i, label: 'Taxi sedan', kind: 'car', dimsM: { length: 4.8, width: 1.85, height: 1.45 } },
  ],
  'company-vehicles': [
    { match: /box.?truck|delivery/i, label: 'Delivery / box truck', kind: 'truck', dimsM: { length: 7.5, width: 2.5, height: 3.4 } },
    { match: /semi|tractor/i, label: 'Semi tractor', kind: 'truck', dimsM: { length: 9, width: 2.6, height: 4 } },
    { match: /van/i, label: 'Fleet van', kind: 'truck', dimsM: { length: 5.9, width: 2.1, height: 2.8 } },
    { match: /pickup/i, label: 'Fleet pickup', kind: 'car', dimsM: { length: 5.3, width: 2, height: 1.9 } },
  ],
};

export function silhouetteFor(layer: TransportLayerId,
  vehicleType: string | null | undefined): Silhouette {
  const type = typeof vehicleType === 'string' ? vehicleType.trim() : '';
  const hit = type
    ? TYPE_CLASSES[layer].find(c => c.match.test(type)) : undefined;
  if (hit) {
    return { label: hit.label, baseKind: hit.kind, dimsM: hit.dimsM,
      partNames: vehicleModel(hit.kind).parts.map(p => p.name),
      exactness: 'TYPE_CLASS',
      modelLabel: `${hit.label} silhouette (type ${type}; class dims, not an exact-unit measurement)` };
  }
  const kind = transportLayer(layer).genericKind;
  const base = vehicleModel(kind);
  return { label: `Generic ${transportLayer(layer).label.toLowerCase()} silhouette`,
    baseKind: kind, dimsM: base.dimsM,
    partNames: base.parts.map(p => p.name), exactness: 'GENERIC',
    modelLabel: `Generic ${transportLayer(layer).label.toLowerCase()} silhouette — exact model ${NO_DATA}` };
}

/* ------------------------------------------------------------------ */
/* Vehicle records. Ingest strips person/plate identifiers; a record   */
/* without a public unit id or a valid fix is refused, not repaired.   */
/* ------------------------------------------------------------------ */

export interface TransportVehicle {
  layer: TransportLayerId; feedId: string;
  /** Public unit id only (fleet no. / callsign / ICAO / MMSI). */
  unitId: string;
  operator: string | null; route: string | null;
  vehicleType: string | null;
  lat: number; lon: number; altM: number | null;
  speedKmh: number | null; headingDeg: number | null;
  nextStop: string | null; destination: string | null;
  /** Observation time at source (epoch ms); null = NO_DATA age. */
  observedAtMs: number | null;
  positionTruth: 'OBSERVED' | 'INTERPOLATED' | 'ESTIMATED';
  strippedFields: string[];
}

const FORBIDDEN_FIELDS = ['plate', 'licensePlate', 'licencePlate',
  'driver', 'driverName', 'passenger', 'person', 'personName',
  'phone', 'vin', 'ownerName', 'rider'] as const;

const isRec = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown): string | null =>
  typeof v === 'string' && v.trim() ? v.trim().slice(0, 120) : null;
const num = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v : null;

/** Normalize one raw feed record. Returns null (refused) when the
 *  layer/feed is unknown, the unit id is missing, or the fix is
 *  invalid — a refused record is counted, never painted. Speed is
 *  normalized to km/h from the caller's stated unit; unknown unit
 *  or missing speed stays null (NO_DATA), never 0. */
export function normalizeVehicle(raw: unknown): TransportVehicle | null {
  if (!isRec(raw)) return null;
  const layer = TRANSPORT_LAYERS.find(l => l.id === raw.layer)?.id;
  const feed = typeof raw.feedId === 'string' ? agencyFeed(raw.feedId) : null;
  const unitId = str(raw.unitId);
  const lat = num(raw.lat); const lon = num(raw.lon);
  if (!layer || !feed || !feed.layers.includes(layer) || !unitId
    || lat === null || lon === null
    || lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
  const strippedFields = FORBIDDEN_FIELDS.filter(k => k in raw);
  const speedRaw = num(raw.speed);
  const speedKmh = speedRaw === null || speedRaw < 0 ? null
    : raw.speedUnit === 'kmh' ? speedRaw
    : raw.speedUnit === 'mph' ? speedRaw * 1.609344
    : raw.speedUnit === 'kn' ? speedRaw * 1.852
    : raw.speedUnit === 'ms' ? speedRaw * 3.6
    : null;
  const heading = num(raw.headingDeg);
  return {
    layer, feedId: feed.id, unitId,
    operator: str(raw.operator), route: str(raw.route),
    vehicleType: str(raw.vehicleType), lat, lon,
    altM: num(raw.altM), speedKmh,
    headingDeg: heading === null ? null : ((heading % 360) + 360) % 360,
    nextStop: str(raw.nextStop), destination: str(raw.destination),
    observedAtMs: num(raw.observedAtMs),
    positionTruth: 'OBSERVED', strippedFields: [...strippedFields],
  };
}

/** Freshness from the measured observation time only. */
export function vehicleFreshness(v: TransportVehicle, nowMs: number)
  : { truth: VehicleTruth; ageSec: number | null; observedAtIso: string } {
  if (v.observedAtMs === null || !Number.isFinite(nowMs)) {
    return { truth: 'NO_DATA', ageSec: null, observedAtIso: NO_DATA };
  }
  const ageSec = Math.max(0, (nowMs - v.observedAtMs) / 1000);
  return { truth: classifyVehicleTruth(ageSec), ageSec,
    observedAtIso: new Date(v.observedAtMs).toISOString() };
}

/* ------------------------------------------------------------------ */
/* Interpolation / estimation — honest timestamps, hard caps.          */
/* Between two real observations of the SAME unit: INTERPOLATED.       */
/* Past the last observation: dead-reckoned ESTIMATED, capped per      */
/* layer, and the underlying fix still ages into STALE. No movement    */
/* is ever shown without the timestamps it came from.                  */
/* ------------------------------------------------------------------ */

export interface InterpolatedFix {
  lat: number; lon: number; headingDeg: number | null;
  positionTruth: 'INTERPOLATED';
  fromMs: number; toMs: number; atMs: number;
  label: string;
}

export function interpolateVehicle(prev: TransportVehicle,
  next: TransportVehicle, atMs: number): InterpolatedFix | null {
  if (prev.layer !== next.layer || prev.unitId !== next.unitId
    || prev.observedAtMs === null || next.observedAtMs === null
    || next.observedAtMs <= prev.observedAtMs
    || atMs < prev.observedAtMs || atMs > next.observedAtMs) return null;
  const gapSec = (next.observedAtMs - prev.observedAtMs) / 1000;
  if (gapSec > transportLayer(prev.layer).maxInterpolateGapSec) return null;
  const t = (atMs - prev.observedAtMs) / (next.observedAtMs - prev.observedAtMs);
  /* Antimeridian-aware longitude step. */
  let dLon = next.lon - prev.lon;
  if (dLon > 180) dLon -= 360; else if (dLon < -180) dLon += 360;
  const lonRaw = prev.lon + dLon * t;
  const lon = ((lonRaw + 540) % 360) - 180;
  let headingDeg: number | null = null;
  if (prev.headingDeg !== null && next.headingDeg !== null) {
    let dH = next.headingDeg - prev.headingDeg;
    if (dH > 180) dH -= 360; else if (dH < -180) dH += 360;
    headingDeg = ((prev.headingDeg + dH * t) % 360 + 360) % 360;
  }
  return { lat: prev.lat + (next.lat - prev.lat) * t, lon, headingDeg,
    positionTruth: 'INTERPOLATED',
    fromMs: prev.observedAtMs, toMs: next.observedAtMs, atMs,
    label: `INTERPOLATED between observations `
      + `${new Date(prev.observedAtMs).toISOString()} and `
      + `${new Date(next.observedAtMs).toISOString()} — not a live fix` };
}

/** Display position for one fix at `nowMs`: observed, or dead-
 *  reckoned ESTIMATED within the layer cap. Past the cap (or with
 *  no speed/heading/timestamp) the observed point is shown as-is
 *  and its freshness truth carries the staleness. */
export function displayPosition(v: TransportVehicle, nowMs: number)
  : { lat: number; lon: number; positionTruth: 'OBSERVED' | 'ESTIMATED';
      truth: VehicleTruth; ageSec: number | null; label: string } {
  const fresh = vehicleFreshness(v, nowMs);
  const cap = transportLayer(v.layer).maxEstimateSec;
  if (fresh.ageSec === null || fresh.ageSec <= 0 || fresh.ageSec > cap
    || v.speedKmh === null || v.headingDeg === null) {
    return { lat: v.lat, lon: v.lon, positionTruth: 'OBSERVED',
      truth: fresh.truth, ageSec: fresh.ageSec,
      label: fresh.ageSec === null
        ? `position as reported; observation time ${NO_DATA}`
        : `observed ${fresh.observedAtIso} (${Math.round(fresh.ageSec)}s ago, ${fresh.truth})` };
  }
  const est = estimatePosition(v.lat, v.lon, v.headingDeg,
    v.speedKmh / 1.852, fresh.ageSec);
  return { lat: est.lat, lon: est.lng,
    positionTruth: est.estimated ? 'ESTIMATED' : 'OBSERVED',
    truth: fresh.truth, ageSec: fresh.ageSec,
    label: est.estimated
      ? `ESTIMATED from fix ${fresh.observedAtIso} (${Math.round(fresh.ageSec)}s ago, ${fresh.truth})`
      : `observed ${fresh.observedAtIso} (${Math.round(fresh.ageSec)}s ago, ${fresh.truth})` };
}

/* ------------------------------------------------------------------ */
/* Route lines. A scheduled shape (GTFS shapes/stops) and an observed  */
/* breadcrumb trail are different truths and are labelled as such.     */
/* Fewer than two valid points = NO_DATA line, never a drawn guess.    */
/* ------------------------------------------------------------------ */

export interface RoutePoint { lat: number; lon: number; label?: string | null }
export interface RouteLine {
  routeId: string; layer: TransportLayerId;
  kind: 'SCHEDULED_SHAPE' | 'OBSERVED_TRACK';
  segments: RoutePoint[][]; pointCount: number;
  lengthKm: number | null; label: string;
}

const haversineKm = (a: RoutePoint, b: RoutePoint): number => {
  const R = 6371; const dLat = (b.lat - a.lat) * Math.PI / 180;
  let dLonDeg = b.lon - a.lon;
  if (dLonDeg > 180) dLonDeg -= 360; else if (dLonDeg < -180) dLonDeg += 360;
  const dLon = dLonDeg * Math.PI / 180;
  const s = Math.sin(dLat / 2) ** 2
    + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180)
    * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
};

const validPoint = (p: RoutePoint): boolean =>
  Number.isFinite(p.lat) && Number.isFinite(p.lon)
  && p.lat >= -90 && p.lat <= 90 && p.lon >= -180 && p.lon <= 180;

/** Scheduled shape line from GTFS shape/stop points, in order. */
export function scheduledRouteLine(routeId: string,
  layer: TransportLayerId, points: RoutePoint[]): RouteLine {
  const clean = (Array.isArray(points) ? points : []).filter(validPoint)
    .filter((p, i, a) => i === 0 || p.lat !== a[i - 1].lat || p.lon !== a[i - 1].lon);
  if (clean.length < 2) {
    return { routeId, layer, kind: 'SCHEDULED_SHAPE', segments: [],
      pointCount: clean.length, lengthKm: null,
      label: `Route ${routeId || NO_DATA}: shape ${NO_DATA} — no line drawn` };
  }
  let lengthKm = 0;
  for (let i = 1; i < clean.length; i++) lengthKm += haversineKm(clean[i - 1], clean[i]);
  return { routeId, layer, kind: 'SCHEDULED_SHAPE', segments: [clean],
    pointCount: clean.length, lengthKm,
    label: `Route ${routeId} scheduled shape (${clean.length} points, `
      + `${lengthKm.toFixed(1)} km) — schedule geometry, not a live vehicle` };
}

/** Observed breadcrumb track for one unit. A time gap beyond the
 *  layer interpolation cap breaks the line — the gap is shown as a
 *  gap, never bridged with an invented path. */
export function observedTrackLine(v: TransportVehicle,
  history: TransportVehicle[]): RouteLine {
  const pts = (Array.isArray(history) ? history : [])
    .filter(h => h.layer === v.layer && h.unitId === v.unitId
      && h.observedAtMs !== null && validPoint(h))
    .sort((a, b) => (a.observedAtMs ?? 0) - (b.observedAtMs ?? 0));
  const capMs = transportLayer(v.layer).maxInterpolateGapSec * 1000;
  const segments: RoutePoint[][] = [];
  let current: RoutePoint[] = []; let prevMs: number | null = null;
  for (const h of pts) {
    if (prevMs !== null && (h.observedAtMs ?? 0) - prevMs > capMs) {
      if (current.length >= 2) segments.push(current);
      current = [];
    }
    current.push({ lat: h.lat, lon: h.lon });
    prevMs = h.observedAtMs;
  }
  if (current.length >= 2) segments.push(current);
  const pointCount = segments.reduce((n, s) => n + s.length, 0);
  if (!segments.length) {
    return { routeId: v.route ?? NO_DATA, layer: v.layer,
      kind: 'OBSERVED_TRACK', segments: [], pointCount: 0, lengthKm: null,
      label: `Unit ${v.unitId}: observed track ${NO_DATA} — no line drawn` };
  }
  let lengthKm = 0;
  for (const seg of segments) {
    for (let i = 1; i < seg.length; i++) lengthKm += haversineKm(seg[i - 1], seg[i]);
  }
  return { routeId: v.route ?? NO_DATA, layer: v.layer,
    kind: 'OBSERVED_TRACK', segments, pointCount, lengthKm,
    label: `Unit ${v.unitId} observed track (${pointCount} fixes, `
      + `${segments.length} segment${segments.length === 1 ? '' : 's'}, `
      + `${lengthKm.toFixed(1)} km) — gaps are gaps, not bridged` };
}

/* ------------------------------------------------------------------ */
/* Detail popup model. Every field present; missing = NO_DATA,         */
/* never invented, never 0. No person/plate field exists here.         */
/* ------------------------------------------------------------------ */

export interface VehicleDetail {
  title: string; layer: TransportLayerId;
  silhouette: Silhouette;
  rows: { label: string; value: string }[];
  freshnessTruth: VehicleTruth;
}

const compass = (deg: number): string =>
  ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(deg / 45) % 8];

export function vehicleDetail(v: TransportVehicle, nowMs: number)
  : VehicleDetail {
  const feed = agencyFeed(v.feedId);
  const fresh = vehicleFreshness(v, nowMs);
  const disp = displayPosition(v, nowMs);
  const sil = silhouetteFor(v.layer, v.vehicleType);
  const orNo = (s: string | null): string => s ?? NO_DATA;
  return {
    title: `${transportLayer(v.layer).emoji} ${v.unitId}`,
    layer: v.layer, silhouette: sil, freshnessTruth: fresh.truth,
    rows: [
      { label: 'Model', value: sil.modelLabel },
      { label: 'Operator', value: orNo(v.operator) },
      { label: 'Route', value: orNo(v.route) },
      { label: 'Unit id (public)', value: v.unitId },
      { label: 'Vehicle type', value: orNo(v.vehicleType) },
      { label: 'Speed', value: v.speedKmh === null ? NO_DATA
        : `${v.speedKmh.toFixed(0)} km/h (${(v.speedKmh / 1.609344).toFixed(0)} mph)` },
      { label: 'Heading', value: v.headingDeg === null ? NO_DATA
        : `${v.headingDeg.toFixed(0)}° ${compass(v.headingDeg)}` },
      { label: 'Next stop', value: orNo(v.nextStop) },
      { label: 'Destination', value: orNo(v.destination) },
      { label: 'Source', value: feed ? `${feed.label} — ${feed.attribution}` : NO_DATA },
      { label: 'Freshness', value: fresh.ageSec === null
        ? `${NO_DATA} (observation time not reported)`
        : `${fresh.truth} — observed ${fresh.observedAtIso}, ${Math.round(fresh.ageSec)}s ago` },
      { label: 'Position', value: disp.label },
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Layer plan: selectable-only paint plan + counts (parts = sum).      */
/* Selected layer with no paintable feed = faded tap card, zero        */
/* vehicles, inert. Records from non-paintable feeds are refused       */
/* and counted — predicted/catalog/faded data never paints.            */
/* ------------------------------------------------------------------ */

export interface LayerPlan {
  layer: TransportLayerId; selected: boolean;
  state: 'PAINTING' | 'FADED_TAP' | 'CATALOG_ONLY' | 'NOT_SELECTED';
  vehicles: TransportVehicle[];
  refused: number;
  truthCounts: Record<VehicleTruth, number>;
  tapCard: string | null;
  label: string;
}

export interface TransportPlan {
  layers: LayerPlan[];
  counts: { painted: number; refused: number; excludedUnselected: number;
    selectedLayers: number; totalLayers: number };
  label: string;
}

const zeroTruth = (): Record<VehicleTruth, number> =>
  ({ SIMULATED: 0, LIVE: 0, DELAYED: 0, STALE: 0, NO_DATA: 0 });

export function planTransportLayers(sel: LayerSelection,
  rawRecords: unknown[], nowMs: number): TransportPlan {
  const records = (Array.isArray(rawRecords) ? rawRecords : [])
    .map(normalizeVehicle);
  const layers: LayerPlan[] = TRANSPORT_LAYERS.map(layer => {
    const mine = records.filter((r): r is TransportVehicle =>
      r !== null && r.layer === layer.id);
    if (!isLayerSelected(sel, layer.id)) {
      return { layer: layer.id, selected: false, state: 'NOT_SELECTED',
        vehicles: [], refused: 0, truthCounts: zeroTruth(), tapCard: null,
        label: `${layer.emoji} ${layer.label} not selected — nothing fetched or painted` };
    }
    const vehicles = mine.filter(r => {
      const feed = agencyFeed(r.feedId);
      return feed !== null && feedCanPaint(feed);
    });
    const refused = mine.length - vehicles.length;
    const truthCounts = zeroTruth();
    for (const v of vehicles) truthCounts[vehicleFreshness(v, nowMs).truth]++;
    const paintable = layerCanPaint(layer.id);
    const faded = feedsForLayer(layer.id)
      .filter(f => f.access === 'FADED_TAP_QUEUE');
    const state: LayerPlan['state'] = paintable ? 'PAINTING'
      : faded.length ? 'FADED_TAP' : 'CATALOG_ONLY';
    const tapCard = state === 'PAINTING' ? null
      : `${layer.emoji} ${layer.label} faded — ${layer.truth} `
        + faded.map(f => `${f.label}: ${f.tapStep}`).join(' ');
    return { layer: layer.id, selected: true, state, vehicles, refused,
      truthCounts, tapCard,
      label: state === 'PAINTING'
        ? `${layer.emoji} ${layer.label}: ${vehicles.length} painted `
          + `(LIVE ${truthCounts.LIVE} · DELAYED ${truthCounts.DELAYED} · `
          + `STALE ${truthCounts.STALE} · NO_DATA ${truthCounts.NO_DATA})`
          + (refused ? ` · ${refused} refused (non-paintable feed)` : '')
        : `${layer.emoji} ${layer.label}: 0 painted — ${state === 'FADED_TAP'
          ? 'faded, owner tap turns it on' : 'catalog only'}`
          + (refused ? ` · ${refused} refused (non-paintable feed)` : '') };
  });
  const painted = layers.reduce((n, l) => n + l.vehicles.length, 0);
  const refused = layers.reduce((n, l) => n + l.refused, 0);
  const excludedUnselected = records.filter(r => r !== null
    && !isLayerSelected(sel, r.layer)).length;
  const invalid = records.filter(r => r === null).length;
  return { layers,
    counts: { painted, refused: refused + invalid, excludedUnselected,
      selectedLayers: sel.selected.length, totalLayers: TRANSPORT_LAYERS.length },
    label: `Transport layers: ${sel.selected.length}/${TRANSPORT_LAYERS.length} `
      + `selected · ${painted} vehicles painted · ${refused + invalid} refused `
      + `· ${excludedUnselected} excluded (unselected layer)` };
}

/** Catalog counts — parts always sum to the total. */
export function transportCounts(): {
  layers: number; feeds: number;
  byAccess: Record<FeedAccess, number>;
  paintableFeeds: number; paintableLayers: number;
  fadedLayers: number;
} {
  const byAccess: Record<FeedAccess, number> = {
    KEYLESS_WIRED: 0, KEYLESS_CATALOG: 0, FADED_TAP_QUEUE: 0, DO_NOT_GET: 0 };
  for (const f of AGENCY_FEEDS) byAccess[f.access]++;
  return { layers: TRANSPORT_LAYERS.length, feeds: AGENCY_FEEDS.length,
    byAccess,
    paintableFeeds: AGENCY_FEEDS.filter(feedCanPaint).length,
    paintableLayers: TRANSPORT_LAYERS.filter(l => layerCanPaint(l.id)).length,
    fadedLayers: TRANSPORT_LAYERS.filter(l => !layerCanPaint(l.id)).length };
}

export function transportLiveViolations(): string[] {
  const v: string[] = [];
  const c = transportCounts();
  const accessSum = Object.values(c.byAccess).reduce((a, b) => a + b, 0);
  if (accessSum !== c.feeds) v.push('feed access counts do not sum');
  if (c.paintableLayers + c.fadedLayers !== c.layers) {
    v.push('layer paintable/faded counts do not sum');
  }
  if (TRANSPORT_LAYERS.length !== 7) v.push('expected 7 selectable layers');
  for (const layer of TRANSPORT_LAYERS) {
    if (!feedsForLayer(layer.id).length) v.push(`${layer.id}: no agency feed`);
    const sil = silhouetteFor(layer.id, null);
    if (sil.exactness !== 'GENERIC' || !sil.modelLabel.includes(NO_DATA)) {
      v.push(`${layer.id}: unknown type not generic-labelled`);
    }
  }
  for (const f of AGENCY_FEEDS) {
    if (f.access === 'DO_NOT_GET' && feedCanPaint(f)) {
      v.push(`${f.id}: DO_NOT_GET feed can paint`);
    }
    if (f.access !== 'KEYLESS_WIRED' && feedCanPaint(f)) {
      v.push(`${f.id}: unwired feed can paint`);
    }
    if (f.positionKind !== 'OBSERVED_POSITION' && feedCanPaint(f)) {
      v.push(`${f.id}: non-position feed can paint`);
    }
  }
  /* Privacy: forbidden fields stripped, never in the popup. */
  const dirty = normalizeVehicle({ layer: 'taxis', feedId: 'taxi-agency-feed',
    unitId: 'T-1', lat: 40.7, lon: -74, plate: 'ABC123', driver: 'X' });
  if (!dirty || dirty.strippedFields.length !== 2) v.push('forbidden fields not stripped');
  if (dirty) {
    const detail = vehicleDetail(dirty, 0);
    const text = JSON.stringify(detail);
    if (text.includes('ABC123') || /plate|driver/i.test(text)) {
      v.push('person/plate data reached popup');
    }
    if (!detail.rows.every(r => r.value.length > 0)) v.push('empty popup row');
  }
  /* Selectable-only: nothing selected paints nothing. */
  const plane = { layer: 'planes', feedId: 'adsb-lol', unitId: 'TEST1',
    lat: 40.8, lon: -73.9, observedAtMs: 1_000_000 };
  const none = planTransportLayers(emptySelection(), [plane], 1_010_000);
  if (none.counts.painted !== 0 || none.counts.excludedUnselected !== 1) {
    v.push('unselected layer painted');
  }
  const some = planTransportLayers({ selected: ['planes'] }, [plane], 1_010_000);
  if (some.counts.painted !== 1) v.push('selected wired layer did not paint');
  const truthSum = Object.values(
    some.layers.find(l => l.layer === 'planes')!.truthCounts)
    .reduce((a, b) => a + b, 0);
  if (truthSum !== some.counts.painted) v.push('truth counts do not sum to painted');
  /* Faded layer selected: tap card, zero painted. */
  const fadedPlan = planTransportLayers({ selected: ['taxis'] }, [dirty], 0);
  const taxi = fadedPlan.layers.find(l => l.layer === 'taxis')!;
  if (taxi.state !== 'FADED_TAP' || taxi.vehicles.length !== 0 || !taxi.tapCard) {
    v.push('faded taxi layer not inert with tap card');
  }
  /* Interpolation caps + route NO_DATA. */
  const a = normalizeVehicle({ ...plane, observedAtMs: 0, headingDeg: 350 })!;
  const b = normalizeVehicle({ ...plane, lat: 40.9, observedAtMs: 60_000,
    headingDeg: 10 })!;
  const mid = interpolateVehicle(a, b, 30_000);
  if (!mid || mid.positionTruth !== 'INTERPOLATED'
    || Math.abs(mid.lat - 40.85) > 1e-9) v.push('interpolation wrong');
  const far = normalizeVehicle({ ...plane, observedAtMs: 10_000_000 })!;
  if (interpolateVehicle(a, far, 5_000_000) !== null) {
    v.push('interpolation across huge gap allowed');
  }
  if (scheduledRouteLine('R1', 'buses', [{ lat: 40.7, lon: -74 }]).lengthKm !== null) {
    v.push('single-point route invented a line');
  }
  return v;
}
