/* Real floor plans from public sources — lawful + privacy first
 * (owner Dec 26 follow-up: "Real floor plans public sources, bots
 * generate labelled if unavailable, privacy lawful").
 *
 * ORDER, always:
 *  1. A VERIFIED public plan (open licence or official public map,
 *     attribution + date on record) for a PUBLIC place -> REAL_PUBLIC.
 *  2. Otherwise bots generate the interior -> BOT_GENERATED,
 *     labelled SIMULATED everywhere it shows. Never dressed as real.
 *
 * PRIVACY LAW in code, not just words:
 *  - Private homes/trailers: real interiors are NEVER fetched,
 *    scraped, or inferred from listings/photos. Simulated only,
 *    unless Daniel himself provides his own plan (OWNER_PROVIDED).
 *  - Listing sites (Zillow/Realtor/...): LINK_ONLY at most, never
 *    scraped or embedded — their plans belong to the listing owner.
 *  - Venue maps (mall/airport/campus): official link, embed only
 *    where the venue licence allows; attribution always.
 *  - OSM indoor data: ODbL, embed with attribution; elements tagged
 *    access=private/no are dropped by the parser, always.
 * No fetch happens in this module: planners build requests, parsers
 * read responses. A fetch is an owner tap elsewhere. No key, no
 * credits. CAN_EXECUTE=false. */
import { PLAN_SOURCES, type PlaceType } from './drone-floorplans';

export const FLOOR_PLAN_CAN_EXECUTE = false as const;

export type PlacePrivacy = 'PUBLIC_PLACE' | 'SEMI_PUBLIC_VENUE' | 'PRIVATE_HOME';
export type LawfulUse =
  | 'EMBED_WITH_ATTRIBUTION'  // open licence, show it + credit
  | 'LINK_ONLY'               // official page, do not copy/embed
  | 'OWNER_PROVIDED_ONLY'     // only Daniel's own plan, given by him
  | 'REFUSED'                 // never fetch/scrape this
  | 'SIMULATED';              // bot-generated, labelled
export type PlanResolution = 'REAL_PUBLIC' | 'OWNER_PROVIDED' | 'BOT_GENERATED';

export interface FloorPlanSource {
  id: string; label: string; covers: string; url: string;
  licence: string; lawfulUse: LawfulUse; privacy: PlacePrivacy;
  attribution: string; note: string;
}

export const FLOOR_PLAN_SOURCES: FloorPlanSource[] = [
  { id: 'osm-indoor', label: 'OpenStreetMap Indoor Mapping', covers: 'Indoor rooms/levels where mapped: malls, stations, campuses, public buildings', url: 'https://wiki.openstreetmap.org/wiki/Indoor_Mapping', licence: 'ODbL', lawfulUse: 'EMBED_WITH_ATTRIBUTION', privacy: 'PUBLIC_PLACE', attribution: '© OpenStreetMap contributors (ODbL)', note: 'Keyless via Overpass on owner tap. access=private/no elements dropped.' },
  { id: 'overture-buildings', label: 'Overture Maps Buildings', covers: 'Global footprints/heights (exterior), address spine — not room interiors', url: 'https://overturemaps.org/', licence: 'ODbL / CDLA', lawfulUse: 'EMBED_WITH_ATTRIBUTION', privacy: 'PUBLIC_PLACE', attribution: 'Overture Maps Foundation', note: 'Footprint only; interior still bot-generated unless OSM indoor exists.' },
  { id: 'nps-maps', label: 'National Park Service maps', covers: 'Visitor centres, lodges, campground maps (public agency)', url: 'https://www.nps.gov/', licence: 'Public agency', lawfulUse: 'LINK_ONLY', privacy: 'PUBLIC_PLACE', attribution: 'National Park Service', note: 'Official link; embed only per-park terms.' },
  { id: 'recreation-gov', label: 'Recreation.gov campground maps', covers: 'US federal campground site maps', url: 'https://www.recreation.gov/', licence: 'Public agency', lawfulUse: 'LINK_ONLY', privacy: 'PUBLIC_PLACE', attribution: 'Recreation.gov', note: 'Official link for site layouts.' },
  { id: 'venue-official', label: 'Venue official maps (mall/airport/campus/hospital)', covers: 'Public interior maps the venue itself publishes', url: '', licence: 'Venue', lawfulUse: 'LINK_ONLY', privacy: 'SEMI_PUBLIC_VENUE', attribution: 'The venue', note: 'Link to the venue page; never copy a venue plan into MTI6 without its licence.' },
  { id: 'library-museum', label: 'Library / museum / university floor plans', covers: 'Public institution floor plans they publish for visitors', url: '', licence: 'Institution', lawfulUse: 'LINK_ONLY', privacy: 'PUBLIC_PLACE', attribution: 'The institution', note: 'Visitor maps only; staff/secure areas never sought.' },
  { id: 'listing-plans', label: 'Listing floor plans (Zillow/Realtor/Rightmove…)', covers: 'House/trailer plans on sale listings', url: 'https://www.zillow.com/', licence: 'Listing owner', lawfulUse: 'REFUSED', privacy: 'PRIVATE_HOME', attribution: 'Listing owner', note: 'REFUSED: private homes. Never scraped, embedded, or inferred. Daniel may open a listing himself outside MTI6.' },
  { id: 'private-home', label: 'Private home / trailer interior', covers: 'Any real private residence', url: '', licence: 'The resident', lawfulUse: 'OWNER_PROVIDED_ONLY', privacy: 'PRIVATE_HOME', attribution: 'The resident', note: 'Only a plan Daniel himself provides for his own place. Otherwise simulated.' },
  { id: 'bot-generated', label: 'Bots generate it (MTI6 simulation)', covers: 'Any building with no verified public plan', url: '', licence: 'MTI6 simulation', lawfulUse: 'SIMULATED', privacy: 'PUBLIC_PLACE', attribution: 'MTI6 bots — SIMULATED', note: 'Fallback everywhere else, labelled SIMULATED on screen.' },
];
export const floorPlanSource = (id: string): FloorPlanSource | null =>
  FLOOR_PLAN_SOURCES.find((s) => s.id === id) ?? null;
/* Registry must stay reconciled with the older PLAN_SOURCES list. */
export const PLAN_SOURCES_RECONCILED = PLAN_SOURCES.every((p) =>
  FLOOR_PLAN_SOURCES.some((s) => s.id === p.id || p.id === 'overpass-buildings'
    || p.id === 'venue-maps' || p.id === 'bot-built'));

export const privacyForType = (type: PlaceType): PlacePrivacy =>
  type === 'house' || type === 'trailer' ? 'PRIVATE_HOME'
    : type === 'venue' || type === 'business' ? 'SEMI_PUBLIC_VENUE'
      : 'PUBLIC_PLACE';

export interface VerifiedPublicPlan {
  sourceId: string;
  /** ISO date the plan was fetched/verified. */
  fetchedAt: string;
  attribution: string;
  roomCount: number;
  /** Daniel provided his own plan himself. */
  ownerProvided?: boolean;
}
export interface PlanDecision {
  resolution: PlanResolution;
  label: string;
  reason: string;
  source: FloorPlanSource | null;
  /** True only when a real plan may be shown as real. */
  showAsReal: boolean;
}

const BOT_LABEL = 'BOT-GENERATED interior — SIMULATED, not a real floor plan.';
const isIsoDate = (s: string) => /^\d{4}-\d{2}-\d{2}/.test(s)
  && !Number.isNaN(Date.parse(s));

/** Decide real vs bot-generated. Privacy beats availability: a
 * private home never resolves REAL_PUBLIC, whatever is offered. */
export function resolveFloorPlan(input: {
  type: PlaceType;
  plan?: VerifiedPublicPlan | null;
}): PlanDecision {
  const privacy = privacyForType(input.type);
  const bot = floorPlanSource('bot-generated');
  const fallback = (reason: string): PlanDecision => ({
    resolution: 'BOT_GENERATED', label: BOT_LABEL, reason,
    source: bot, showAsReal: false,
  });
  const plan = input.plan ?? null;
  if (privacy === 'PRIVATE_HOME') {
    if (plan?.ownerProvided && plan.roomCount > 0 && isIsoDate(plan.fetchedAt)) {
      return {
        resolution: 'OWNER_PROVIDED',
        label: 'OWNER-PROVIDED plan — Daniel gave this plan himself.',
        reason: 'Private place: only Daniel-provided plans are shown.',
        source: floorPlanSource('private-home'), showAsReal: true,
      };
    }
    return fallback('Private home/trailer: real interiors never fetched (privacy). Bots generate a labelled simulation.');
  }
  if (!plan) return fallback('No verified public plan on record for this building yet.');
  const source = floorPlanSource(plan.sourceId);
  if (!source) return fallback(`Unknown plan source "${plan.sourceId}" — not trusted, bots generate instead.`);
  if (source.lawfulUse === 'REFUSED' || source.lawfulUse === 'OWNER_PROVIDED_ONLY') {
    return fallback(`${source.label}: ${source.lawfulUse} — lawful/privacy refusal, bots generate instead.`);
  }
  if (source.lawfulUse === 'LINK_ONLY') {
    return fallback(`${source.label} is link-only (${source.licence}): open the official map; inside MTI6 bots generate a labelled simulation.`);
  }
  if (source.lawfulUse !== 'EMBED_WITH_ATTRIBUTION') {
    return fallback(`${source.label} may not be embedded; bots generate instead.`);
  }
  if (!plan.attribution.trim() || !isIsoDate(plan.fetchedAt) || plan.roomCount <= 0) {
    return fallback('Public plan record incomplete (attribution/date/rooms) — not shown as real.');
  }
  return {
    resolution: 'REAL_PUBLIC',
    label: `REAL public floor plan — ${source.label}, ${plan.attribution}, verified ${plan.fetchedAt.slice(0, 10)}.`,
    reason: 'Verified public plan, open licence, attribution on record.',
    source, showAsReal: true,
  };
}

/* ---- OSM indoor (public places): planner + parser, no fetch ---- */
/** Overpass query for indoor rooms/corridors of public buildings.
 * Build-never-send: an owner tap elsewhere runs it. */
export function overpassIndoorQuery(lat: number, lon: number, radiusM = 250): string {
  const r = Math.max(25, Math.min(1000, Math.round(radiusM)));
  return `[out:json][timeout:20];(
    way(around:${r},${lat},${lon})["indoor"];
    node(around:${r},${lat},${lon})["indoor"];
    way(around:${r},${lat},${lon})["building:part"];
  );out center tags 200;`;
}
export interface OsmIndoorRoom {
  id: string; name: string; level: number; kind: string;
  lat: number; lon: number;
  source: 'osm-indoor'; attribution: string;
}
const PRIVATE_ACCESS = new Set(['private', 'no', 'customers-only-private']);
/** Parse Overpass indoor elements. Privacy filter is hard: anything
 * access=private/no, or a private residence interior, is dropped —
 * never returned, never shown. */
export function parseOsmIndoor(json: unknown): OsmIndoorRoom[] {
  const els = (json as { elements?: unknown[] })?.elements;
  if (!Array.isArray(els)) return [];
  const out: OsmIndoorRoom[] = [];
  for (const e of els as Array<Record<string, any>>) {
    const t = e.tags ?? {};
    const access = String(t.access ?? '').toLowerCase();
    if (PRIVATE_ACCESS.has(access)) continue;
    const building = String(t.building ?? '').toLowerCase();
    if (['house', 'detached', 'semidetached_house', 'residential', 'apartments']
      .includes(building) && !t.amenity && !t.shop) continue;
    const indoor = String(t.indoor ?? '');
    if (!indoor && !t['building:part']) continue;
    const lat = e.lat ?? e.center?.lat;
    const lon = e.lon ?? e.center?.lon;
    if (typeof lat !== 'number' || typeof lon !== 'number') continue;
    const levelRaw = Number.parseFloat(String(t.level ?? t['building:levels'] ?? '0'));
    out.push({
      id: `osm-${e.type}-${e.id}`,
      name: String(t.name ?? t.ref ?? indoor ?? 'Room'),
      level: Number.isFinite(levelRaw) ? Math.trunc(levelRaw) : 0,
      kind: indoor || 'building-part',
      lat, lon, source: 'osm-indoor',
      attribution: '© OpenStreetMap contributors (ODbL)',
    });
    if (out.length >= 200) break;
  }
  return out;
}
/** A parsed OSM indoor result becomes a verifiable plan record only
 * with rooms + a date; empty result = no public plan, bots generate. */
export function osmPlanRecord(
  rooms: OsmIndoorRoom[], fetchedAt: string,
): VerifiedPublicPlan | null {
  if (rooms.length === 0 || !isIsoDate(fetchedAt)) return null;
  return {
    sourceId: 'osm-indoor', fetchedAt,
    attribution: rooms[0].attribution, roomCount: rooms.length,
  };
}

/** Honesty/privacy guard over the registry itself. */
export function floorPlanSourceViolations(): string[] {
  const v: string[] = [];
  for (const s of FLOOR_PLAN_SOURCES) {
    if (s.privacy === 'PRIVATE_HOME'
      && s.lawfulUse === 'EMBED_WITH_ATTRIBUTION') v.push(`${s.id}:private-embed`);
    if (!s.attribution.trim()) v.push(`${s.id}:no-attribution`);
    if (!s.licence.trim()) v.push(`${s.id}:no-licence`);
  }
  const listing = floorPlanSource('listing-plans');
  if (listing?.lawfulUse !== 'REFUSED') v.push('listing-not-refused');
  const bot = floorPlanSource('bot-generated');
  if (bot?.lawfulUse !== 'SIMULATED') v.push('bot-not-labelled-simulated');
  if (!PLAN_SOURCES_RECONCILED) v.push('plan-sources-unreconciled');
  return v;
}
