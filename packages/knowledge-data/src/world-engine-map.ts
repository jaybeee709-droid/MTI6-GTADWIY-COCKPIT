/**
 * World Engine Map + Immersive Business Template contract
 * (2026-12-13, owner "Proceed" for held bunches). Single home:
 * web src/world-engine-map.ts is a shim, Expo mobile/tablet
 * imports this same file — phone = tablet, no copy, no drift.
 * Doctrine: docs/WORLD-ENGINE-MAP.md.
 *
 * Truth law: the master world map is ONE map everywhere
 * (Home/World/Earnings/Crypto-context/Opportunities/Hard
 * Assets/Positions/Bot Ops). A business pin exists ONLY from a
 * recorded business with recorded coordinates + provenance.
 * No fake pins, businesses, inventory or prices. UNKNOWN is
 * never zero; there is no 0-100 score anywhere here. Bots
 * prepare only — they never sign, hold keys, or move money;
 * STAR (he/him) coordinates, the 12 canonical Tribe principals
 * keep their names, Angels stay a separate registry.
 */

// ------------------------------------------------------------- surfaces
export type WorldEngineSurface =
  | 'home' | 'world' | 'earnings' | 'crypto' | 'opportunities'
  | 'hard-assets' | 'positions' | 'bot-ops';

export interface SurfaceMapRule {
  surface: WorldEngineSurface;
  label: string;
  /** master = the one World Engine Map; crypto-globe = separate. */
  mapKind: 'master-world-map' | 'crypto-globe-ball';
  localBusinesses: boolean;
  note: string;
}

export const WORLD_ENGINE_SURFACES: SurfaceMapRule[] = [
  { surface: 'home', label: 'Home', mapKind: 'master-world-map', localBusinesses: true, note: 'World Globe home IS the master map.' },
  { surface: 'world', label: 'World', mapKind: 'master-world-map', localBusinesses: true, note: 'Free Roam over the master map.' },
  { surface: 'earnings', label: 'Earnings', mapKind: 'master-world-map', localBusinesses: true, note: 'Master map with the Earnings filter on.' },
  { surface: 'crypto', label: 'Crypto', mapKind: 'crypto-globe-ball', localBusinesses: false, note: 'Separate crypto-only globe-ball with stars; NO local businesses, ever.' },
  { surface: 'opportunities', label: 'Opportunities', mapKind: 'master-world-map', localBusinesses: true, note: 'Opportunity businesses on the master map.' },
  { surface: 'hard-assets', label: 'Hard Assets', mapKind: 'master-world-map', localBusinesses: true, note: 'Dealers/stores on the master map (core built by Hard Assets slice).' },
  { surface: 'positions', label: 'Positions', mapKind: 'master-world-map', localBusinesses: true, note: 'Owned/run businesses behind positions, on the master map.' },
  { surface: 'bot-ops', label: 'Bot Ops', mapKind: 'master-world-map', localBusinesses: true, note: 'Where bots monitor/prepare — recorded assignments only, no fake activity.' },
];

export function surfaceRule(surface: WorldEngineSurface): SurfaceMapRule {
  return WORLD_ENGINE_SURFACES.find((s) => s.surface === surface) ?? WORLD_ENGINE_SURFACES[1];
}

// ------------------------------------------------- business relationships
export type BusinessRelationship =
  | 'OWN' | 'RUN' | 'PARTNER' | 'MONITOR' | 'USED' | 'OPPORTUNITY';

export const BUSINESS_RELATIONSHIPS: { id: BusinessRelationship; label: string; blurb: string }[] = [
  { id: 'OWN', label: 'Own', blurb: 'Daniel owns it — recorded ownership only.' },
  { id: 'RUN', label: 'Run', blurb: 'Daniel / MTI6 operates it day to day.' },
  { id: 'PARTNER', label: 'Partner', blurb: 'Recorded partner business.' },
  { id: 'MONITOR', label: 'Monitor', blurb: 'Watched by STAR / a Tribe principal; monitoring is not ownership.' },
  { id: 'USED', label: 'Used', blurb: 'A business Daniel uses (supplier, dealer, service).' },
  { id: 'OPPORTUNITY', label: 'Opportunity', blurb: 'A recorded opportunity business — prepared, never executed by bots.' },
];

// ------------------------------------------------------------- free roam
export const FREE_ROAM_LEVELS = [
  'World', 'Country', 'State', 'City', 'Neighborhood', 'District', 'Business',
] as const;
export type FreeRoamLevel = (typeof FREE_ROAM_LEVELS)[number];

export interface FreeRoamPath {
  level: FreeRoamLevel;
  /** Recorded place labels only; missing levels stay UNKNOWN. */
  labels: Partial<Record<FreeRoamLevel, string>>;
}

export function freeRoamBreadcrumb(path: FreeRoamPath): string {
  return FREE_ROAM_LEVELS
    .slice(0, FREE_ROAM_LEVELS.indexOf(path.level) + 1)
    .map((l) => path.labels[l] ?? (l === 'World' ? 'World' : 'UNKNOWN'))
    .join(' → ');
}

// ------------------------------------------------------- business record
export type BusinessTruthState = 'UNVERIFIED' | 'RECORDED' | 'VERIFIED';

export interface BusinessRecord {
  id: string;
  name: string;
  category: string;
  relationship: BusinessRelationship;
  truthState: BusinessTruthState;
  /** Provenance is mandatory; no provenance = no record, no pin. */
  provenance: string;
  place?: Partial<Record<Exclude<FreeRoamLevel, 'World' | 'Business'>, string>>;
  /** Recorded coordinates only — never geocoded from a label here. */
  lat?: number;
  lon?: number;
  earningsCategory?: string;
}

export function businessPinRefusal(b: BusinessRecord): string | null {
  if (!b.provenance?.trim()) return 'No provenance — a business without a source never pins.';
  if (typeof b.lat !== 'number' || typeof b.lon !== 'number')
    return 'No recorded coordinates — place labels never pin by themselves.';
  if (b.lat < -90 || b.lat > 90 || b.lon < -180 || b.lon > 180)
    return 'Recorded coordinates out of range — refused, not corrected by guessing.';
  return null;
}

export function businessPin(b: BusinessRecord): { lat: number; lon: number } | null {
  return businessPinRefusal(b) ? null : { lat: b.lat as number, lon: b.lon as number };
}

export interface MapFilter {
  relationships?: BusinessRelationship[];
  /** Earnings filter: only businesses tied to a recorded earnings category. */
  earningsOnly?: boolean;
  category?: string;
}

export function filterBusinesses(records: BusinessRecord[], f: MapFilter): BusinessRecord[] {
  return records.filter((b) =>
    (!f.relationships?.length || f.relationships.includes(b.relationship)) &&
    (!f.earningsOnly || !!b.earningsCategory) &&
    (!f.category || b.category === f.category));
}

export function mapSummary(records: BusinessRecord[], f: MapFilter = {}) {
  const shown = filterBusinesses(records, f);
  return {
    recorded: records.length,
    shown: shown.length,
    pins: shown.filter((b) => businessPin(b)).length,
    state: records.length === 0 ? 'NO_DATA' as const : 'RECORDED' as const,
    engine: 'NOT_CONNECTED' as const,
  };
}

// ------------------------------------------- immersive business template
export const CATEGORY_SECTIONS = [
  'Businesses', 'Opportunities', 'Dealers', 'Suppliers',
  'Buyers', 'Bots', 'Intelligence', 'World Map',
] as const;
export type CategorySection = (typeof CATEGORY_SECTIONS)[number];

export const BUSINESS_ROOMS = [
  'Lobby', 'Inventory', 'Intelligence', 'Opportunity', 'Documents', 'Bot',
] as const;
export type BusinessRoom = (typeof BUSINESS_ROOMS)[number];

export const ROOM_BLURBS: Record<BusinessRoom, string> = {
  Lobby: 'Entrance: what this business is, its relationship, truth state and provenance.',
  Inventory: 'Recorded inventory only — empty stays NO_DATA, never stocked by invention.',
  Intelligence: 'Recorded research with provenance; UNKNOWN stays UNKNOWN, no scores.',
  Opportunity: 'Prepared opportunities (pipeline ends at PREPARED; Daniel decides/signs).',
  Documents: 'Recorded documents only; missing documents are named, not fabricated.',
  Bot: 'Assigned STAR / Tribe principal (canonical names); bots prepare, never sign or move money.',
};

export interface SpecializedStore {
  id: string;
  label: string;
  rooms: BusinessRoom[];
  guardrail: string;
}

export const SPECIALIZED_STORES: SpecializedStore[] = [
  { id: 'precious-metals', label: 'Precious Metals', rooms: [...BUSINESS_ROOMS], guardrail: 'Spot/premium only from a connected sourced feed; otherwise UNKNOWN — never a made-up price.' },
  { id: 'gemstone', label: 'Gemstone', rooms: [...BUSINESS_ROOMS], guardrail: 'Certificates recorded or UNKNOWN; no invented grading or valuation.' },
  { id: 'affiliate', label: 'Affiliate', rooms: [...BUSINESS_ROOMS], guardrail: 'Programs recorded with terms provenance; no fake commissions or payouts.' },
  { id: 'freelance', label: 'Freelance', rooms: [...BUSINESS_ROOMS], guardrail: 'Listings from recorded sources only; pay UNKNOWN unless source-stated.' },
  { id: 'real-estate', label: 'Real Estate', rooms: [...BUSINESS_ROOMS], guardrail: 'Parcels/listings recorded with provenance; no invented rents, yields or values.' },
  { id: 'e-commerce', label: 'E-commerce', rooms: [...BUSINESS_ROOMS], guardrail: 'Catalog from recorded inventory only; checkout prepares, Daniel approves/pays.' },
  { id: 'collectibles', label: 'Collectibles', rooms: [...BUSINESS_ROOMS], guardrail: 'Provenance/authenticity recorded or UNKNOWN; no invented rarity or price.' },
];

// -------------------------------------- bot-designed store blueprints
export interface StoreBlueprint {
  id: string;
  category: string;
  specializedStoreId: string | null;
  sections: CategorySection[];
  rooms: BusinessRoom[];
  /** Who/what drafted it — provenance is mandatory. */
  draftedBy: string;
  provenance: string;
  state: 'DRAFT_OWNER_REVIEW';
  inventory: never[];
  prices: never[];
}

/**
 * A bot may auto-generate a store SHELL from a blueprint. The
 * shell carries structure + provenance and waits for owner
 * review; it never invents a business, inventory, or a price.
 */
export function draftStoreBlueprint(input: {
  category: string;
  draftedBy: string;
  provenance: string;
}): { ok: boolean; errors: string[]; blueprint: StoreBlueprint | null } {
  const errors: string[] = [];
  if (!input.category?.trim()) errors.push('Category is required.');
  if (!input.draftedBy?.trim()) errors.push('Drafted-by (STAR / canonical Tribe principal / Daniel) is required.');
  if (!input.provenance?.trim()) errors.push('Provenance is required — no source, no store shell.');
  if (errors.length) return { ok: false, errors, blueprint: null };
  const specialized = SPECIALIZED_STORES.find(
    (s) => s.label.toLowerCase() === input.category.trim().toLowerCase());
  return {
    ok: true,
    errors: [],
    blueprint: {
      id: `blueprint-${input.category.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      category: input.category.trim(),
      specializedStoreId: specialized?.id ?? null,
      sections: [...CATEGORY_SECTIONS],
      rooms: [...BUSINESS_ROOMS],
      draftedBy: input.draftedBy.trim(),
      provenance: input.provenance.trim(),
      state: 'DRAFT_OWNER_REVIEW',
      inventory: [],
      prices: [],
    },
  };
}

// ------------------------------------------------------------ honesty
export function worldEngineMapHonestyViolations(): string[] {
  const v: string[] = [];
  const crypto = surfaceRule('crypto');
  if (crypto.mapKind !== 'crypto-globe-ball' || crypto.localBusinesses)
    v.push('crypto surface must stay the separate crypto-only globe-ball');
  for (const s of WORLD_ENGINE_SURFACES)
    if (s.surface !== 'crypto' && s.mapKind !== 'master-world-map')
      v.push(`${s.surface} must use the master world map`);
  if (FREE_ROAM_LEVELS.join('>') !== 'World>Country>State>City>Neighborhood>District>Business')
    v.push('free roam ladder changed');
  if (CATEGORY_SECTIONS.length !== 8 || BUSINESS_ROOMS.length !== 6)
    v.push('immersive template sections/rooms changed');
  const probe = draftStoreBlueprint({ category: 'Precious Metals', draftedBy: 'STAR', provenance: 'test' });
  if (!probe.blueprint || probe.blueprint.inventory.length || probe.blueprint.prices.length)
    v.push('blueprint must start with no inventory and no prices');
  return v;
}
