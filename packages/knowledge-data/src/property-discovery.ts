/**
 * Property Discovery + Discovery/Roam World contract
 * (2026-12-13, Daniel authorized). Single home: web
 * src/property-discovery.ts is a shim, Expo mobile/tablet
 * imports this same file — phone = tablet, no copy, no drift.
 * Doctrine: docs/PROPERTY-DISCOVERY.md.
 *
 * Truth law: NO invented listings, prices, addresses, acreage,
 * images, or availability. Every candidate field is UNKNOWN
 * unless sourced with provenance from a lawful official/public
 * source. NO scraping listing sites, NO CAPTCHA/auth/paywall
 * bypass, NO private harvesting. Suitability is qualitative
 * bands + evidence + UNKNOWN — never a 0-100 numeric score.
 * UNKNOWN is never zero. Bots research, record, compare and
 * prepare only — they never purchase, spend, sign, hold keys,
 * or move money. Purchase is Daniel only; the pipeline ends
 * at owner approval. STAR (he/him) coordinates; the 12
 * canonical Tribe principals keep their names, functional
 * labels are assignment roles only, Angels are separate.
 * Discovery/Roam is SIMULATION/planning labelled and honest
 * NOT_CONNECTED where no imagery/provider is connected.
 * Map law: World Engine Map is the master map, Earnings is a
 * filter on it, Crypto Globe is separate crypto-only. Pins
 * only from sourced recorded locations, else NO_PINS.
 * Counts law (unchanged elsewhere): Crypto 51/58 live + 7
 * structured, modes on 31, bots present 58/58.
 */
import { TRIBE_PRINCIPALS } from './worlds-data';

// ---------------------------------------------------------- provenance
export type TruthState = 'UNVERIFIED' | 'UNKNOWN' | 'VERIFIED' | 'STALE' | 'CONFLICTED';

/** A sourced value: value is present ONLY with provenance. */
export interface Sourced<T> {
  value: T | null; // null renders UNKNOWN, never 0 / '' as fact
  provenance: string | null; // official/public source + date
  truthState: TruthState;
}
export const unknownField = <T>(): Sourced<T> => ({
  value: null, provenance: null, truthState: 'UNKNOWN',
});
export function sourcedField<T>(value: T, provenance: string): Sourced<T> | null {
  if (!provenance?.trim()) return null; // no source, no value
  return { value, provenance: provenance.trim(), truthState: 'UNVERIFIED' };
}
export function fieldLabel<T>(f: Sourced<T>): string {
  return f.value === null || !f.provenance ? 'UNKNOWN' : String(f.value);
}

export const LAWFUL_SOURCE_RULES = [
  'Official/public sources first: county parcel/appraiser/tax records, USGS/FEMA/state water & flood data, zoning ordinances, utility/internet provider coverage pages, owner-supplied records.',
  'No scraping listing sites; no CAPTCHA, auth, or paywall bypass; no private harvesting.',
  'A listing seen by Daniel may be recorded only as Daniel-supplied with his provenance note; bots do not invent or refresh it as live.',
  'Discovery is not verification: a recorded candidate stays UNVERIFIED until evidence promotes it.',
] as const;

// ----------------------------------------------------- candidate model
export type PropertyStatus =
  | 'WATCHLIST' | 'RESEARCHING' | 'SHORTLISTED' | 'TOP_CANDIDATE'
  | 'OWNER_REVIEW' | 'OWNER_APPROVED' | 'REJECTED' | 'ARCHIVED';
export const PROPERTY_STATUSES: PropertyStatus[] = [
  'WATCHLIST', 'RESEARCHING', 'SHORTLISTED', 'TOP_CANDIDATE',
  'OWNER_REVIEW', 'OWNER_APPROVED', 'REJECTED', 'ARCHIVED',
];

export interface PropertyImage {
  /** Recorded reference only (owner-supplied / licensed / official). */
  ref: string;
  provenance: string;
  kind: 'OWNER_SUPPLIED' | 'OFFICIAL_PUBLIC' | 'LICENSED';
}

export interface PropertyCandidate {
  id: string;
  state: Sourced<string>;
  county: Sourced<string>;
  city: Sourced<string>;
  address: Sourced<string>;
  acreage: Sourced<number>;
  price: Sourced<number>; // recorded asking figure only, with provenance + date in provenance
  springWater: Sourced<boolean>;
  wellCapable: Sourced<boolean>;
  internet: Sourced<string>;
  floodRisk: Sourced<string>;
  zoning: Sourced<string>;
  notes: string[]; // recorded notes only; empty is honest
  images: PropertyImage[]; // empty unless recorded with provenance
  status: PropertyStatus;
  /** Recorded coordinates only; absent => no map pin. */
  lat?: number;
  lon?: number;
  coordinateProvenance?: string;
  recordedBy: string; // 'STAR' | canonical Tribe principal | 'Daniel'
  provenance: string; // how this candidate entered the record
  truthState: TruthState;
}

/** Honest empty registry: no candidate exists until recorded. */
export const PROPERTY_CANDIDATES: PropertyCandidate[] = [];

const CANONICAL = new Set(TRIBE_PRINCIPALS.map((p) => p.displayName));
export function isCanonicalRecorder(name: string): boolean {
  return name === 'STAR' || name === 'Daniel' || CANONICAL.has(name);
}

/** Create a candidate shell: every factual field starts UNKNOWN. */
export function newCandidate(input: {
  id: string; recordedBy: string; provenance: string;
}): { ok: boolean; errors: string[]; candidate: PropertyCandidate | null } {
  const errors: string[] = [];
  if (!input.id?.trim()) errors.push('Candidate id is required.');
  if (!isCanonicalRecorder(input.recordedBy ?? ''))
    errors.push('Recorded-by must be STAR, Daniel, or a canonical Tribe principal (assignment roles never replace names).');
  if (!input.provenance?.trim())
    errors.push('Provenance is required — no source, no candidate.');
  if (errors.length) return { ok: false, errors, candidate: null };
  return {
    ok: true, errors: [],
    candidate: {
      id: input.id.trim(),
      state: unknownField(), county: unknownField(), city: unknownField(),
      address: unknownField(), acreage: unknownField(), price: unknownField(),
      springWater: unknownField(), wellCapable: unknownField(),
      internet: unknownField(), floodRisk: unknownField(), zoning: unknownField(),
      notes: [], images: [], status: 'WATCHLIST',
      recordedBy: input.recordedBy, provenance: input.provenance.trim(),
      truthState: 'UNVERIFIED',
    },
  };
}

/** Fill one field only from a sourced value; unsourced is refused. */
export function withSourcedField<K extends
  'state'|'county'|'city'|'address'|'acreage'|'price'|'springWater'|'wellCapable'|'internet'|'floodRisk'|'zoning'>(
  c: PropertyCandidate, key: K,
  value: NonNullable<PropertyCandidate[K]['value']>, provenance: string,
): { ok: boolean; errors: string[]; candidate: PropertyCandidate } {
  const f = sourcedField(value, provenance);
  if (!f) return { ok: false, errors: [`${key}: provenance required; field stays UNKNOWN.`], candidate: c };
  if ((key === 'acreage' || key === 'price') &&
      (typeof value !== 'number' || !Number.isFinite(value) || value < 0))
    return { ok: false, errors: [`${key}: recorded figure must be a finite non-negative number.`], candidate: c };
  return { ok: true, errors: [], candidate: { ...c, [key]: f } };
}

// ------------------------------------------- qualitative suitability
export const SUITABILITY_DIMENSIONS = [
  'Property', 'Water', 'Build', 'Agriculture', 'Fish', 'Warehouse',
  'Manufacturing', 'Expansion', 'Security', 'Future Value', 'Overall',
] as const;
export type SuitabilityDimension = (typeof SUITABILITY_DIMENSIONS)[number];

/** Qualitative band only. There is deliberately no numeric score. */
export type SuitabilityBand =
  | 'UNKNOWN' | 'POOR_FIT' | 'WEAK_FIT' | 'POSSIBLE_FIT'
  | 'GOOD_FIT' | 'STRONG_FIT' | 'CONFLICTED';

export interface SuitabilityAssessment {
  dimension: SuitabilityDimension;
  band: SuitabilityBand;
  evidence: string[]; // recorded evidence refs; empty => band must be UNKNOWN
  provenance: string | null;
  assessedBy: string; // STAR / canonical principal / Daniel
}

export function assessSuitability(input: SuitabilityAssessment):
  { ok: boolean; errors: string[]; assessment: SuitabilityAssessment | null } {
  const errors: string[] = [];
  if (!SUITABILITY_DIMENSIONS.includes(input.dimension)) errors.push('Unknown suitability dimension.');
  if (!isCanonicalRecorder(input.assessedBy ?? '')) errors.push('Assessor must be STAR, Daniel, or a canonical Tribe principal.');
  if (input.band !== 'UNKNOWN' && (input.evidence.length === 0 || !input.provenance?.trim()))
    errors.push('A non-UNKNOWN band needs recorded evidence + provenance; otherwise UNKNOWN.');
  if (errors.length) return { ok: false, errors, assessment: null };
  return { ok: true, errors: [], assessment: { ...input, evidence: [...input.evidence] } };
}

/** Full 11-dimension sheet, all UNKNOWN until evidence is recorded. */
export function emptySuitabilitySheet(assessedBy = 'STAR'): SuitabilityAssessment[] {
  return SUITABILITY_DIMENSIONS.map((dimension) => ({
    dimension, band: 'UNKNOWN' as SuitabilityBand, evidence: [],
    provenance: null, assessedBy,
  }));
}

// --------------------------------------------- land acquisition phases
export interface AcquisitionPhase {
  phase: number; // 1..11
  id: string;
  label: string;
  actor: 'BOTS_RESEARCH' | 'DANIEL_ONLY';
  note: string;
}
export const ACQUISITION_PHASES: AcquisitionPhase[] = [
  { phase: 1, id: 'research-states', label: 'Research States', actor: 'BOTS_RESEARCH', note: 'Compare states from official/public sources.' },
  { phase: 2, id: 'research-counties', label: 'Research Counties', actor: 'BOTS_RESEARCH', note: 'County tax, zoning, water, flood, growth records.' },
  { phase: 3, id: 'research-towns', label: 'Research Towns', actor: 'BOTS_RESEARCH', note: 'Towns/areas within shortlisted counties.' },
  { phase: 4, id: 'research-properties', label: 'Research Properties', actor: 'BOTS_RESEARCH', note: 'Record candidates with provenance only; no invented listings.' },
  { phase: 5, id: 'top-100', label: 'Top 100', actor: 'BOTS_RESEARCH', note: 'Narrow recorded candidates; empty stays empty.' },
  { phase: 6, id: 'top-50', label: 'Top 50', actor: 'BOTS_RESEARCH', note: 'Qualitative bands + evidence, no numeric score.' },
  { phase: 7, id: 'top-25', label: 'Top 25', actor: 'BOTS_RESEARCH', note: 'Deeper county/infrastructure/risk analyses.' },
  { phase: 8, id: 'top-10', label: 'Top 10', actor: 'BOTS_RESEARCH', note: 'Goal-criteria match counts from recorded criteria only.' },
  { phase: 9, id: 'top-5', label: 'Top 5', actor: 'BOTS_RESEARCH', note: 'Prepared comparison for Daniel.' },
  { phase: 10, id: 'final', label: 'Final', actor: 'DANIEL_ONLY', note: 'Daniel chooses / approves. Pipeline ends at owner approval for bots.' },
  { phase: 11, id: 'purchase', label: 'Purchase', actor: 'DANIEL_ONLY', note: 'Purchase is Daniel only. Bots never purchase, spend, sign, or move money.' },
];

/** Bots may advance research phases only; Final/Purchase refused. */
export function botMayAdvanceTo(phase: number): boolean {
  const p = ACQUISITION_PHASES.find((x) => x.phase === phase);
  return !!p && p.actor === 'BOTS_RESEARCH';
}

// -------------------------------------- bot-maintained analyses (empty)
export const ANALYSIS_KINDS = [
  'candidate', 'watchlist', 'price', 'county', 'infrastructure', 'tax',
  'internet', 'water', 'utility', 'development', 'growth', 'risk',
] as const;
export type AnalysisKind = (typeof ANALYSIS_KINDS)[number];

export interface RecordedAnalysis {
  id: string;
  kind: AnalysisKind;
  subjectId: string; // candidate id or recorded place label
  summary: string; // recorded finding, qualitative
  evidence: string[];
  provenance: string;
  recordedBy: string; // STAR / canonical principal (role = assignment)
  assignmentRole?: string; // e.g. 'Research' — never replaces the name
  truthState: TruthState;
  recordedAt: string; // ISO date supplied by recorder
}

/** Honest empty: no analysis exists until a bot records one. */
export const PROPERTY_ANALYSES: RecordedAnalysis[] = [];

export function recordAnalysis(input: RecordedAnalysis):
  { ok: boolean; errors: string[]; analysis: RecordedAnalysis | null } {
  const errors: string[] = [];
  if (!ANALYSIS_KINDS.includes(input.kind)) errors.push('Unknown analysis kind.');
  if (!input.subjectId?.trim() || !input.summary?.trim()) errors.push('Subject and recorded summary are required.');
  if (!input.evidence?.length || !input.provenance?.trim())
    errors.push('Evidence + provenance required; unrecorded analysis does not exist.');
  if (!isCanonicalRecorder(input.recordedBy ?? ''))
    errors.push('Recorder must be STAR, Daniel, or a canonical Tribe principal.');
  if (errors.length) return { ok: false, errors, analysis: null };
  return { ok: true, errors: [], analysis: { ...input, evidence: [...input.evidence] } };
}

export function analysesFor(list: RecordedAnalysis[], subjectId: string): RecordedAnalysis[] {
  return list.filter((a) => a.subjectId === subjectId);
}

// ------------------------------------------ goal-linked criteria match
export interface GoalCriterion {
  id: string;
  label: string; // Daniel's recorded requirement, e.g. 'spring water'
  /** Recorded match state; UNKNOWN until evidence is recorded. */
  state: 'MATCH' | 'NO_MATCH' | 'UNKNOWN';
  evidence: string[];
  provenance: string | null;
}
export interface CriteriaMatch {
  matched: number; // counted from recorded MATCH only
  recorded: number; // criteria with a recorded MATCH/NO_MATCH
  total: number;
  label: string; // e.g. '11 of 15 requirements' only when actually recorded
}
export function criteriaMatch(criteria: GoalCriterion[]): CriteriaMatch {
  const valid = criteria.filter((c) =>
    c.state === 'UNKNOWN' || (c.evidence.length > 0 && !!c.provenance?.trim()));
  const matched = valid.filter((c) => c.state === 'MATCH').length;
  const recorded = valid.filter((c) => c.state !== 'UNKNOWN').length;
  return {
    matched, recorded, total: criteria.length,
    label: recorded === 0
      ? `UNKNOWN — 0 of ${criteria.length} requirements recorded yet`
      : `${matched} of ${criteria.length} requirements (${recorded} recorded, ${criteria.length - recorded} UNKNOWN)`,
  };
}
/** Ranking updates only from recorded matches; ties keep input order. */
export function rankByRecordedMatch<T extends { criteria: GoalCriterion[] }>(items: T[]): T[] {
  return items
    .map((item, i) => ({ item, i, m: criteriaMatch(item.criteria) }))
    .sort((a, b) => b.m.matched - a.m.matched || b.m.recorded - a.m.recorded || a.i - b.i)
    .map((x) => x.item);
}

// ------------------------------------------------ Discovery / Roam
export type RoamMode = 'flying' | 'driving' | 'riding' | 'walking' | 'roam';
export const ROAM_MODES: RoamMode[] = ['flying', 'driving', 'riding', 'walking', 'roam'];

export const VEHICLES = [
  'bicycle', 'motorcycle', 'truck', 'car', 'ATV', 'drone', 'helicopter',
] as const;
export type Vehicle = (typeof VEHICLES)[number];

export type RoamCommandKind =
  | 'show-place' | 'show-candidate-land' | 'show-nearby'
  | 'walk-road' | 'turn-left' | 'turn-right' | 'continue-mile'
  | 'explore-area' | 'nearby-businesses' | 'nearby-homes' | 'nearby-farms'
  | 'spawn-vehicle' | 'switch-mode';

export interface RoamCommand {
  kind: RoamCommandKind;
  /** Recorded/owner-named target label, e.g. 'Crystal River' as named by Daniel. */
  target?: string;
  vehicle?: Vehicle;
  mode?: RoamMode;
}

export interface RoamState {
  /** Always labelled: this is planning/simulation, not live presence. */
  reality: 'SIMULATION';
  provider: 'NOT_CONNECTED' | 'CONNECTED';
  imagery: 'NOT_CONNECTED' | 'CONNECTED';
  mode: RoamMode;
  vehicle: Vehicle | null;
  /** Owner-named / recorded place label; null = nowhere recorded yet. */
  placeLabel: string | null;
  candidateId: string | null;
  /** STAR conversation stays continuous across every command. */
  starConversation: 'CONTINUOUS';
  guide: 'STAR'; // he/him
  log: string[]; // recorded command log, in-session
}

export const initialRoamState = (): RoamState => ({
  reality: 'SIMULATION', provider: 'NOT_CONNECTED', imagery: 'NOT_CONNECTED',
  mode: 'roam', vehicle: null, placeLabel: null, candidateId: null,
  starConversation: 'CONTINUOUS', guide: 'STAR', log: [],
});

export interface RoamResult {
  state: RoamState;
  /** Honest narration: what is simulated vs not connected. */
  narration: string;
  nearby: { businesses: string[]; homes: string[]; farms: string[]; state: 'NO_DATA' | 'RECORDED' };
}

/**
 * Apply a roam command to recorded state only. Nearby results
 * come solely from caller-supplied recorded labels; with none
 * recorded the answer is NO_DATA, never invented places.
 */
export function applyRoamCommand(
  prev: RoamState, cmd: RoamCommand,
  recordedNearby: { businesses?: string[]; homes?: string[]; farms?: string[] } = {},
): RoamResult {
  const state: RoamState = { ...prev, log: [...prev.log, cmd.kind] };
  const nearby = {
    businesses: recordedNearby.businesses ?? [],
    homes: recordedNearby.homes ?? [],
    farms: recordedNearby.farms ?? [],
    state: (recordedNearby.businesses?.length || recordedNearby.homes?.length || recordedNearby.farms?.length)
      ? 'RECORDED' as const : 'NO_DATA' as const,
  };
  const sim = 'SIMULATION/planning view';
  let narration = '';
  switch (cmd.kind) {
    case 'show-place':
      state.placeLabel = cmd.target?.trim() || null;
      narration = state.placeLabel
        ? `${sim}: showing ${state.placeLabel} as named. Imagery/provider ${state.imagery} — no live view is claimed. STAR stays with you.`
        : `${sim}: no place named yet. Name a place and STAR will take you there in the planning view.`;
      break;
    case 'show-candidate-land':
      state.candidateId = cmd.target?.trim() || null;
      narration = state.candidateId
        ? `${sim}: candidate ${state.candidateId} from the recorded registry only; unsourced fields stay UNKNOWN.`
        : `${sim}: no recorded candidate selected. The registry is empty until a candidate is recorded with provenance.`;
      break;
    case 'show-nearby': case 'nearby-businesses': case 'nearby-homes': case 'nearby-farms':
      narration = nearby.state === 'NO_DATA'
        ? `${sim}: nearby businesses/homes/farms are NO_DATA — nothing recorded here yet, and nothing will be invented.`
        : `${sim}: nearby from recorded labels only (${nearby.businesses.length} businesses, ${nearby.homes.length} homes, ${nearby.farms.length} farms).`;
      break;
    case 'walk-road':
      state.mode = 'walking';
      narration = `${sim}: walking the road in the planning view. Provider ${state.provider}; STAR narrates from recorded data only.`;
      break;
    case 'turn-left': case 'turn-right':
      narration = `${sim}: turning ${cmd.kind === 'turn-left' ? 'left' : 'right'} in the planning view; heading is simulated, not live GPS.`;
      break;
    case 'continue-mile':
      narration = `${sim}: continuing one simulated mile. Distance is planning-scale, not measured travel.`;
      break;
    case 'explore-area':
      state.mode = 'roam';
      narration = `${sim}: exploring ${state.placeLabel ?? 'the recorded area'} in Roam Mode. Imagery ${state.imagery} until a provider connects.`;
      break;
    case 'spawn-vehicle':
      state.vehicle = cmd.vehicle && VEHICLES.includes(cmd.vehicle) ? cmd.vehicle : null;
      narration = state.vehicle
        ? `${sim}: ${state.vehicle} spawned in the planning view. No real vehicle is controlled.`
        : `${sim}: choose a vehicle — ${VEHICLES.join(', ')}.`;
      break;
    case 'switch-mode':
      if (cmd.mode && ROAM_MODES.includes(cmd.mode)) state.mode = cmd.mode;
      narration = `${sim}: mode is now ${state.mode}. STAR conversation continues uninterrupted.`;
      break;
  }
  return { state, narration, nearby };
}

// ------------------------------------------------ World Engine Map seam
export interface PropertyPin { candidateId: string; lat: number; lon: number; provenance: string }

/** Pin only from recorded coordinates + provenance; else no pin. */
export function propertyPin(c: PropertyCandidate): PropertyPin | null {
  if (typeof c.lat !== 'number' || typeof c.lon !== 'number') return null;
  if (!Number.isFinite(c.lat) || !Number.isFinite(c.lon)) return null;
  if (c.lat < -90 || c.lat > 90 || c.lon < -180 || c.lon > 180) return null;
  if (!c.coordinateProvenance?.trim()) return null;
  return { candidateId: c.id, lat: c.lat, lon: c.lon, provenance: c.coordinateProvenance.trim() };
}

export interface PropertyMapSummary {
  mapKind: 'master-world-map';
  earningsIsFilter: true;
  cryptoGlobeSeparate: true;
  pins: PropertyPin[];
  state: 'NO_PINS' | 'RECORDED_PINS';
  provider: 'NOT_CONNECTED' | 'CONNECTED';
}
export function propertyMapSummary(
  candidates: PropertyCandidate[],
  provider: 'NOT_CONNECTED' | 'CONNECTED' = 'NOT_CONNECTED',
): PropertyMapSummary {
  const pins = candidates.map(propertyPin).filter((p): p is PropertyPin => p !== null);
  return {
    mapKind: 'master-world-map', earningsIsFilter: true, cryptoGlobeSeparate: true,
    pins, state: pins.length ? 'RECORDED_PINS' : 'NO_PINS', provider,
  };
}

// ------------------------------------------------------------ honesty
export function propertyDiscoveryHonestyViolations(): string[] {
  const v: string[] = [];
  if (PROPERTY_CANDIDATES.length !== 0) v.push('candidate registry must start empty — no invented listings');
  if (PROPERTY_ANALYSES.length !== 0) v.push('analyses must start empty — recorded state only');
  if (SUITABILITY_DIMENSIONS.length !== 11) v.push('suitability dimensions must be the 11 named');
  if (ACQUISITION_PHASES.length !== 11) v.push('acquisition phases must be 1-11');
  if (botMayAdvanceTo(10) || botMayAdvanceTo(11)) v.push('Final/Purchase must stay Daniel only');
  if (!ACQUISITION_PHASES.slice(0, 9).every((p) => p.actor === 'BOTS_RESEARCH'))
    v.push('phases 1-9 are bot research/preparation only');
  const sheet = emptySuitabilitySheet();
  if (sheet.some((s) => s.band !== 'UNKNOWN' || s.evidence.length)) v.push('suitability sheet must start all UNKNOWN');
  const shell = newCandidate({ id: 'probe', recordedBy: 'STAR', provenance: 'probe' });
  if (!shell.candidate || fieldLabel(shell.candidate.price) !== 'UNKNOWN' ||
      shell.candidate.images.length !== 0 || shell.candidate.status !== 'WATCHLIST')
    v.push('candidate shell must start UNKNOWN fields, no images, WATCHLIST');
  if (newCandidate({ id: 'x', recordedBy: 'ResearchBot', provenance: 'p' }).ok)
    v.push('non-canonical recorder must be refused');
  const roam = applyRoamCommand(initialRoamState(), { kind: 'nearby-farms' });
  if (roam.state.reality !== 'SIMULATION' || roam.state.provider !== 'NOT_CONNECTED' ||
      roam.nearby.state !== 'NO_DATA' || roam.state.starConversation !== 'CONTINUOUS')
    v.push('roam must stay SIMULATION + NOT_CONNECTED + NO_DATA + STAR continuous');
  const map = propertyMapSummary([]);
  if (map.state !== 'NO_PINS' || !map.earningsIsFilter || !map.cryptoGlobeSeparate)
    v.push('map seam: master map, Earnings filter, Crypto Globe separate, NO_PINS when empty');
  const m = criteriaMatch([{ id: 'a', label: 'spring', state: 'MATCH', evidence: [], provenance: null }]);
  if (m.matched !== 0) v.push('criteria match without evidence/provenance must not count');
  return v;
}
