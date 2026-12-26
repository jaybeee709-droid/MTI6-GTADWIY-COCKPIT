/**
 * Universal Dashboard — Global Command Deck for ALL Earnings
 * World stores (Daniel, 2026-12-13).
 *
 * Stores: gold, silver, diamonds, affiliate, AI services, real
 * estate, gift cards, cashback, e-commerce, collectibles, jobs,
 * businesses, crypto earnings, plus future bot-discovered
 * categories admitted only with provenance (fail-closed: a
 * future category carries NO location until classified).
 *
 * DATA + PURE LOGIC ONLY: no React, DOM, fetch, timers or
 * storage. Derivation is RECORDED-ONLY. Every registry input is
 * tri-state:
 *   - null / undefined  ⇒ registry not connected/recorded:
 *     the metric is UNKNOWN / NO_DATA, NEVER zero, never $0.
 *   - [] (empty array)  ⇒ a recorded registry measured empty:
 *     counts are a measured 0, said as "0 recorded". Money is
 *     still UNKNOWN with no sourced recorded amount — absence
 *     of earnings is never rendered as $0.
 *   - records           ⇒ derived from those records only,
 *     each carrying provenance (source + timestamp + found-by
 *     canonical Tribe principal, STAR, or UNASSIGNED).
 * Records missing provenance, with an unparseable timestamp, a
 * non-canonical found-by, or an unknown store are EXCLUDED and
 * counted as rejected — never silently repaired or invented.
 *
 * NO numeric scores anywhere: no 0-100 confidence / risk /
 * opportunity / trust score, no confidence percent. Judgement
 * is qualitative bands (evidence, risk, freshness) plus the
 * Anti-Fake-Win confidence classes VERIFIED / ESTIMATED /
 * PROJECTED / SIMULATED / UNKNOWN. Earnings totals use only
 * recorded NET amounts (after costs) that are REALIZED and
 * VERIFIED or ESTIMATED; projected / simulated / unrealized
 * amounts never count as earnings. Any UNKNOWN amount in a
 * period makes that period total UNKNOWN, never a partial sum
 * dressed as a total.
 *
 * Map law: the World Engine Map is the actual master world map
 * (EarningsWorldMap is the existing Earnings surface on it);
 * the Crypto Globe is a separate crypto-only globe-ball and
 * crypto earnings never pin on the earnings map. This contract
 * exposes filter/pin STATE only — pins derive solely from
 * recorded locations whose D4 rule allows geography, else the
 * honest NO_PINS state. Free-roam is preserved; no new map.
 *
 * Bots watch / analyze / prepare / simulate / recommend only.
 * Financial execution is DISABLED; Daniel tap-signs in his own
 * wallet. STAR is he/him and sits above the 12 canonical Tribe
 * principals; role labels are assignments, never identities.
 */
import { TRIBE_PRINCIPALS } from './worlds-data';
import {
  earningsLocationFor, hasRecordProvenance, type EarningsLocationRule, type EarningsOpportunity,
} from './earnings-world';
import type { GainRealityClass } from './truthful-gains';

export const UNIVERSAL_DASHBOARD_EXECUTION_STATE = 'DISABLED' as const;
export const UNIVERSAL_DASHBOARD_LAW =
  'Recorded only: every metric derives from recorded state with provenance, or reads UNKNOWN / NO_DATA. UNKNOWN is never zero, absence is never $0, and judgement is qualitative bands — never a numeric score.' as const;

export type DashboardConfidenceClass = GainRealityClass;
export type EvidenceBand = 'NO_EVIDENCE' | 'SINGLE_SOURCE' | 'MULTI_SOURCE' | 'VERIFIED_EVIDENCE';
export type RiskBand = 'NO_RECORDED_RISK' | 'WATCH' | 'ELEVATED' | 'CRITICAL_CONFIRMED' | 'UNKNOWN';
export type FreshnessBand = 'RECENT' | 'AGING' | 'STALE' | 'UNKNOWN';
export type MetricState = 'MEASURED' | 'UNKNOWN' | 'NO_DATA';

/** Found-by is a canonical principal, STAR, or honestly UNASSIGNED. */
export type FoundBy = string; // validated against CANONICAL_FOUND_BY
export const CANONICAL_FOUND_BY: string[] = [
  'STAR', ...TRIBE_PRINCIPALS.map((t) => t.displayName), 'UNASSIGNED',
];
export const isCanonicalFoundBy = (v: unknown): v is string =>
  typeof v === 'string' && CANONICAL_FOUND_BY.includes(v);

// ------------------------------------------------------------ stores
export interface UniversalStore {
  id: string;
  label: string;
  /** Canonical Earnings categories feeding this store, if any. */
  earningsCategories: string[];
  /**
   * D4-style location rule for this store. NEVER = records may
   * exist but can never pin. PIN_FROM_RECORD = pin only from a
   * specific recorded opportunity's real location.
   */
  locationRule: EarningsLocationRule;
  note: string;
  /** True only for provenance-admitted bot-discovered categories. */
  futureCategory?: boolean;
}

export const UNIVERSAL_STORES: UniversalStore[] = [
  { id: 'gold', label: 'Gold', earningsCategories: [], locationRule: 'PIN_FROM_RECORD', note: 'Physical gold dealers/opportunities; pin only from a recorded location. No price or return is claimed here.' },
  { id: 'silver', label: 'Silver', earningsCategories: [], locationRule: 'PIN_FROM_RECORD', note: 'Physical silver dealers/opportunities; pin only from a recorded location.' },
  { id: 'diamonds', label: 'Diamonds', earningsCategories: [], locationRule: 'PIN_FROM_RECORD', note: 'Diamond dealers/opportunities; pin only from a recorded location. Provenance before any claim.' },
  { id: 'affiliate', label: 'Affiliate', earningsCategories: ['Affiliate Programs'], locationRule: 'NEVER', note: 'D4: Affiliate Programs NEVER carry location — records exist, pins never do.' },
  { id: 'ai-services', label: 'AI Services', earningsCategories: ['AI Service Opportunities'], locationRule: 'PIN_FROM_RECORD', note: 'AI service opportunities; pin only from a specific recorded opportunity.' },
  { id: 'real-estate', label: 'Real Estate', earningsCategories: ['Rental Opportunities'], locationRule: 'PLACE_BOUND', note: 'Place-bound by nature; a pin still needs a specific recorded opportunity with a real location.' },
  { id: 'gift-cards', label: 'Gift Cards', earningsCategories: ['Gift Cards'], locationRule: 'NEVER', note: 'D4: Gift Cards NEVER carry location.' },
  { id: 'cashback', label: 'Cashback', earningsCategories: ['Cashback', 'Reward Programs', 'Loyalty Points', 'Rebates', 'Coupons', 'Referral Programs', 'Banking Bonuses', 'Savings Rewards', 'Promotional Offers'], locationRule: 'NEVER', note: 'D4: cashback/rewards lanes NEVER carry location. Original category is preserved on every record.' },
  { id: 'e-commerce', label: 'E-Commerce', earningsCategories: ['Commerce Opportunities'], locationRule: 'PIN_FROM_RECORD', note: 'Commerce opportunities; pin only from a specific recorded opportunity.' },
  { id: 'collectibles', label: 'Collectibles', earningsCategories: [], locationRule: 'PIN_FROM_RECORD', note: 'Collectibles dealers/listings recorded with provenance; pin only from a recorded location. No scraping of listings.' },
  { id: 'jobs', label: 'Jobs', earningsCategories: ['Gig Economy Opportunities', 'Freelance Opportunities', 'Side Hustles', 'Survey Opportunities', 'Content Creation Earnings'], locationRule: 'PIN_FROM_RECORD', note: 'Work/gig lanes; the original D4 category rule still governs each record (e.g. Survey NEVER pins).' },
  { id: 'businesses', label: 'Businesses', earningsCategories: ['Local Money-Making Opportunities'], locationRule: 'PLACE_BOUND', note: 'Local businesses/opportunities; pin only from a recorded business location.' },
  { id: 'crypto-earnings', label: 'Crypto Earnings', earningsCategories: [], locationRule: 'NEVER', note: 'Crypto belongs to DEX and CEX World / the Crypto Globe (separate globe-ball, crypto only, no local businesses). Aggregated here for command view; never pins on the earnings map, never executes.' },
];

/** A future bot-discovered category, admitted only with provenance. */
export interface FutureStoreDefinition {
  id: string;
  label: string;
  source: string;
  recordedAt: string;
  foundBy: FoundBy;
}

// ------------------------------------------------------------ records
interface Provenance {
  /** Where it was found — required, lawful source only. */
  source: string;
  /** ISO timestamp the record was recorded/found. */
  recordedAt: string;
  foundBy: FoundBy;
  /** Assignment role label (Research/Risk/…) — never an identity. */
  assignmentRole?: string;
}

export interface DashboardOpportunity extends Provenance {
  id: string;
  storeId: string;
  title: string;
  /** Original canonical Earnings category, when one applies. */
  category?: string;
  truthState: 'VERIFIED' | 'UNVERIFIED' | 'UNKNOWN';
  watchlisted?: boolean;
  businessId?: string;
  placeLabel?: string;
  lat?: number;
  lon?: number;
}

export interface DashboardEarning extends Provenance {
  id: string;
  storeId: string;
  title: string;
  /** Recorded NET amount after costs; null = UNKNOWN, never zero. */
  netAmountUsd: number | null;
  confidenceClass: DashboardConfidenceClass;
  realization: 'REALIZED' | 'UNREALIZED' | 'UNKNOWN';
  /** 'YYYY-MM' the earning belongs to; derived from recordedAt if absent. */
  monthKey?: string;
}

export interface DashboardIncomeStream extends Provenance {
  id: string;
  storeId: string;
  label: string;
  state: 'ACTIVE' | 'PAUSED' | 'ENDED' | 'UNKNOWN';
}

export interface DashboardRiskAlert extends Provenance {
  id: string;
  storeId: string;
  title: string;
  /** Red is reserved for CONFIRMED_ACTIVE only. */
  state: 'CONFIRMED_ACTIVE' | 'WATCH' | 'UNCONFIRMED' | 'RESOLVED';
  severityBand: 'WATCH' | 'ELEVATED' | 'CRITICAL';
}

export interface DashboardBusiness extends Provenance {
  id: string;
  storeId: string;
  name: string;
  placeLabel?: string;
  lat?: number;
  lon?: number;
}

export interface DashboardLocation extends Provenance {
  id: string;
  storeId?: string;
  label: string;
  lat: number;
  lon: number;
}

export interface DashboardBotDiscovery extends Provenance {
  id: string;
  storeId: string;
  title: string;
}

export type DashboardFeedId = 'opportunity' | 'earnings' | 'risk' | 'bot-activity';

export interface DashboardFeedEvent extends Provenance {
  id: string;
  feed: DashboardFeedId;
  storeId?: string;
  title: string;
  detail?: string;
  netAmountUsd?: number | null;
  confidenceClass?: DashboardConfidenceClass;
  riskState?: DashboardRiskAlert['state'];
}

/**
 * Tri-state registries: null/undefined = not connected/recorded
 * (UNKNOWN), [] = recorded registry measured empty.
 */
export interface UniversalDashboardInput {
  opportunities?: DashboardOpportunity[] | null;
  earnings?: DashboardEarning[] | null;
  incomeStreams?: DashboardIncomeStream[] | null;
  riskAlerts?: DashboardRiskAlert[] | null;
  botDiscoveries?: DashboardBotDiscovery[] | null;
  businesses?: DashboardBusiness[] | null;
  locations?: DashboardLocation[] | null;
  events?: DashboardFeedEvent[] | null;
  futureStores?: FutureStoreDefinition[] | null;
}

export interface UniversalDashboardOptions {
  /** ISO "now" for monthly/freshness derivation; defaults to real now. */
  nowIso?: string;
  /** 'YYYY-MM' for Monthly Earnings; defaults to now's month (UTC). */
  monthKey?: string;
  feedLimit?: number;
}

// ------------------------------------------------------------ output
export interface DashboardMetric {
  id: string;
  label: string;
  state: MetricState;
  /** null whenever UNKNOWN/NO_DATA — never zero-for-unknown. */
  value: number | null;
  display: string;
  detail: string;
  evidenceBand: EvidenceBand;
  /** Money metrics only: weakest confidence class in the total. */
  confidenceClass?: DashboardConfidenceClass;
  /** Risk metric only: red permitted iff CONFIRMED+ACTIVE exists. */
  alertBand?: RiskBand;
}

export interface DashboardFeedItem {
  id: string;
  feed: DashboardFeedId;
  storeId: string | null;
  storeLabel: string;
  title: string;
  detail: string;
  recordedAt: string;
  source: string;
  foundBy: string;
  confidenceClass: DashboardConfidenceClass | null;
  riskState: DashboardRiskAlert['state'] | null;
  freshness: FreshnessBand;
}

export interface DashboardFeed {
  id: DashboardFeedId;
  label: string;
  state: 'RECORDED_EVENTS' | 'NO_RECORDED_EVENTS' | 'NOT_CONNECTED';
  /** Measured recorded total; null when NOT_CONNECTED. */
  totalRecorded: number | null;
  items: DashboardFeedItem[];
  emptyMessage: string;
}

export interface StoreSummary {
  store: UniversalStore;
  state: 'RECORDED' | 'NO_DATA';
  opportunities: number | null;
  verifiedOpportunities: number | null;
  watchlisted: number | null;
  monthlyEarningsUsd: number | null;
  monthlyConfidence: DashboardConfidenceClass;
  lifetimeEarningsUsd: number | null;
  lifetimeConfidence: DashboardConfidenceClass;
  riskBand: RiskBand;
  evidenceBand: EvidenceBand;
  freshness: FreshnessBand;
  lastRecordedAt: string | null;
  foundByPrincipals: string[];
  detail: string;
}

export interface MapPin {
  recordId: string;
  storeId: string;
  label: string;
  placeLabel: string | null;
  lat: number;
  lon: number;
  source: string;
  recordedAt: string;
  foundBy: string;
}

export interface WorldEngineMapPanelState {
  mapKind: 'WORLD_ENGINE_MAP';
  /** Existing surface this seam feeds; no new map is created. */
  surface: 'EarningsWorldMap';
  storeFilter: string | null;
  locationRule: EarningsLocationRule | null;
  pinState: 'PINS_FROM_RECORDS' | 'NO_PINS' | 'UNKNOWN';
  pins: MapPin[];
  freeRoamPreserved: true;
  note: string;
}

export interface UniversalDashboard {
  executionState: typeof UNIVERSAL_DASHBOARD_EXECUTION_STATE;
  law: string;
  monthKey: string;
  metrics: DashboardMetric[];
  stores: StoreSummary[];
  feeds: DashboardFeed[];
  map: WorldEngineMapPanelState;
  /** Records excluded for missing/invalid provenance etc. */
  rejectedRecords: number;
  rejectionReasons: string[];
  starLine: string;
}

// ------------------------------------------------------------ helpers
const validTs = (v: unknown): v is string =>
  typeof v === 'string' && Number.isFinite(Date.parse(v));
const validLat = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= -90 && v <= 90;
const validLon = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= -180 && v <= 180;

export function effectiveStores(
  futureStores?: FutureStoreDefinition[] | null,
): { stores: UniversalStore[]; rejected: string[] } {
  const stores = [...UNIVERSAL_STORES];
  const rejected: string[] = [];
  for (const f of futureStores ?? []) {
    if (!f.id?.trim() || !f.label?.trim() || !f.source?.trim()
      || !validTs(f.recordedAt) || !isCanonicalFoundBy(f.foundBy)) {
      rejected.push(`future-store:${f.id || 'unnamed'}:missing-provenance-or-non-canonical-found-by`);
      continue;
    }
    if (stores.some((s) => s.id === f.id)) {
      rejected.push(`future-store:${f.id}:duplicate-id`);
      continue;
    }
    stores.push({
      id: f.id, label: f.label, earningsCategories: [],
      // Fail-closed: unclassified categories never carry location.
      locationRule: 'NEVER', futureCategory: true,
      note: `Bot-discovered category recorded by ${f.foundBy} (${f.source}). UNVERIFIED; NEVER carries location until Daniel classifies it.`,
    });
  }
  return { stores, rejected };
}

function provenanceErrors(
  kind: string, r: Provenance & { id: string; storeId?: string },
  storeIds: Set<string>, storeRequired: boolean,
): string[] {
  const e: string[] = [];
  if (!r.id?.trim()) e.push(`${kind}:missing-id`);
  // D5: source+timestamp via the one shared gate; canonical
  // found-by below is this surface's stricter addition.
  if (!hasRecordProvenance(r)) e.push(`${kind}:${r.id || '?'}:missing-provenance-source-or-timestamp`);
  if (!isCanonicalFoundBy(r.foundBy)) e.push(`${kind}:${r.id || '?'}:non-canonical-found-by`);
  if (storeRequired && !(r.storeId && storeIds.has(r.storeId))) {
    e.push(`${kind}:${r.id || '?'}:unknown-store`);
  }
  if (!storeRequired && r.storeId && !storeIds.has(r.storeId)) {
    e.push(`${kind}:${r.id || '?'}:unknown-store`);
  }
  return e;
}

function accept<T extends Provenance & { id: string; storeId?: string }>(
  kind: string, rows: T[] | null | undefined,
  storeIds: Set<string>, storeRequired: boolean,
  reasons: string[],
): T[] | null {
  if (rows === null || rows === undefined) return null;
  const out: T[] = [];
  for (const r of rows) {
    const e = provenanceErrors(kind, r, storeIds, storeRequired);
    if (e.length) reasons.push(...e);
    else out.push(r);
  }
  return out;
}

export function freshnessBand(recordedAt: string | null, nowMs: number): FreshnessBand {
  if (!recordedAt || !validTs(recordedAt)) return 'UNKNOWN';
  const ageDays = (nowMs - Date.parse(recordedAt)) / 86_400_000;
  if (ageDays < 0) return 'UNKNOWN'; // future-dated: not fresh, unmeasured
  if (ageDays <= 7) return 'RECENT';
  if (ageDays <= 30) return 'AGING';
  return 'STALE';
}

function evidenceBand(rows: Array<Provenance & { truthState?: string; confidenceClass?: string }> | null): EvidenceBand {
  if (!rows || rows.length === 0) return 'NO_EVIDENCE';
  if (rows.some((r) => r.truthState === 'VERIFIED' || r.confidenceClass === 'VERIFIED')) {
    return 'VERIFIED_EVIDENCE';
  }
  const sources = new Set(rows.map((r) => r.source.trim().toLowerCase()));
  return sources.size > 1 ? 'MULTI_SOURCE' : 'SINGLE_SOURCE';
}

const money = (v: number) => `$${v.toFixed(2)}`;

/**
 * Earnings total over recorded NET, REALIZED, VERIFIED/ESTIMATED
 * amounts only. Projected/simulated/unrealized are excluded and
 * named; any UNKNOWN amount poisons the total to UNKNOWN.
 */
function earningsTotal(
  rows: DashboardEarning[] | null,
): { value: number | null; confidence: DashboardConfidenceClass; detail: string } {
  if (rows === null) {
    return { value: null, confidence: 'UNKNOWN', detail: 'No recorded earnings registry connected — UNKNOWN, never $0.' };
  }
  const eligible = rows.filter((r) =>
    r.realization === 'REALIZED'
    && (r.confidenceClass === 'VERIFIED' || r.confidenceClass === 'ESTIMATED'));
  const excluded = rows.length - eligible.length;
  const excludedNote = excluded > 0
    ? ` ${excluded} projected/simulated/unrealized/unknown-class record(s) excluded — they never count as earnings.`
    : '';
  if (eligible.length === 0) {
    return { value: null, confidence: 'UNKNOWN', detail: `NO_DATA — no sourced recorded realized net amount.${excludedNote}` };
  }
  if (eligible.some((r) => r.netAmountUsd === null || !Number.isFinite(r.netAmountUsd))) {
    return { value: null, confidence: 'UNKNOWN', detail: `UNKNOWN — at least one recorded net amount is unmeasured; a partial sum is never dressed as a total.${excludedNote}` };
  }
  const value = eligible.reduce((s, r) => s + (r.netAmountUsd as number), 0);
  const confidence: DashboardConfidenceClass =
    eligible.some((r) => r.confidenceClass === 'ESTIMATED') ? 'ESTIMATED' : 'VERIFIED';
  return {
    value, confidence,
    detail: `Sum of ${eligible.length} recorded realized net amount(s) after costs (${confidence}).${excludedNote}`,
  };
}

const monthOf = (r: DashboardEarning) =>
  r.monthKey && /^\d{4}-\d{2}$/.test(r.monthKey) ? r.monthKey : r.recordedAt.slice(0, 7);

function countMetric(
  id: string, label: string, value: number | null,
  detail: string, band: EvidenceBand, extra?: Partial<DashboardMetric>,
): DashboardMetric {
  return {
    id, label,
    state: value === null ? 'UNKNOWN' : 'MEASURED',
    value,
    display: value === null ? 'UNKNOWN' : `${value} recorded`,
    detail, evidenceBand: band, ...extra,
  };
}

// ------------------------------------------------------------ map seam
export function deriveMapPanelState(
  input: UniversalDashboardInput,
  storeFilter: string | null = null,
): WorldEngineMapPanelState {
  const { stores } = effectiveStores(input.futureStores);
  const storeIds = new Set(stores.map((s) => s.id));
  const reasons: string[] = [];
  const opps = accept('opportunity', input.opportunities, storeIds, true, reasons);
  const businesses = accept('business', input.businesses, storeIds, true, reasons);
  const locations = accept('location', input.locations, storeIds, false, reasons);
  const selected = storeFilter ? stores.find((s) => s.id === storeFilter) ?? null : null;

  const pins: MapPin[] = [];
  const pinEligible = (storeId: string, category?: string) => {
    const store = stores.find((s) => s.id === storeId);
    if (!store || store.locationRule === 'NEVER') return false;
    // The original D4 category rule governs the record itself.
    if (category && earningsLocationFor(category) === 'NEVER') return false;
    return true;
  };
  for (const r of opps ?? []) {
    if (storeFilter && r.storeId !== storeFilter) continue;
    if (!pinEligible(r.storeId, r.category) || !validLat(r.lat) || !validLon(r.lon)) continue;
    pins.push({
      recordId: r.id, storeId: r.storeId, label: r.title,
      placeLabel: r.placeLabel ?? null, lat: r.lat, lon: r.lon,
      source: r.source, recordedAt: r.recordedAt, foundBy: r.foundBy,
    });
  }
  for (const b of businesses ?? []) {
    if (storeFilter && b.storeId !== storeFilter) continue;
    if (!pinEligible(b.storeId) || !validLat(b.lat) || !validLon(b.lon)) continue;
    pins.push({
      recordId: b.id, storeId: b.storeId, label: b.name,
      placeLabel: b.placeLabel ?? null, lat: b.lat, lon: b.lon,
      source: b.source, recordedAt: b.recordedAt, foundBy: b.foundBy,
    });
  }
  for (const l of locations ?? []) {
    if (!l.storeId) continue; // unscoped locations never pin a store view
    if (storeFilter && l.storeId !== storeFilter) continue;
    if (!pinEligible(l.storeId) || !validLat(l.lat) || !validLon(l.lon)) continue;
    pins.push({
      recordId: l.id, storeId: l.storeId, label: l.label,
      placeLabel: l.label, lat: l.lat, lon: l.lon,
      source: l.source, recordedAt: l.recordedAt, foundBy: l.foundBy,
    });
  }

  const anyRegistry = opps !== null || businesses !== null || locations !== null;
  return {
    mapKind: 'WORLD_ENGINE_MAP',
    surface: 'EarningsWorldMap',
    storeFilter,
    locationRule: selected?.locationRule ?? null,
    pinState: pins.length > 0 ? 'PINS_FROM_RECORDS' : anyRegistry ? 'NO_PINS' : 'UNKNOWN',
    pins,
    freeRoamPreserved: true,
    note: pins.length > 0
      ? `${pins.length} pin(s) from recorded locations only (D4-eligible, provenance on each). Filter state feeds the existing EarningsWorldMap surface; free-roam preserved, no new map.`
      : anyRegistry
        ? 'NO_PINS — no recorded D4-eligible location yet. Pins are never invented; discovery records a real location first. Free-roam preserved.'
        : 'UNKNOWN — no recorded opportunity/business/location registry connected, so pin state is unmeasured, not zero. Free-roam preserved.',
  };
}

// ------------------------------------------------------------ adapter
const CATEGORY_TO_STORE: Record<string, string> = Object.fromEntries(
  UNIVERSAL_STORES.flatMap((s) => s.earningsCategories.map((c) => [c, s.id])),
);

/**
 * Adapt the existing recorded Earnings opportunities (UNVERIFIED,
 * source-required, D4 location law already applied at write
 * time) into dashboard input. Every other registry stays
 * unconnected ⇒ its metrics honestly read UNKNOWN. Found-by is
 * UNASSIGNED: the legacy record carries no principal, and one
 * is never invented for it.
 */
export function earningsRecordsToDashboardInput(
  records: EarningsOpportunity[],
): UniversalDashboardInput {
  return {
    opportunities: records.map((r) => ({
      id: r.id,
      storeId: CATEGORY_TO_STORE[r.category] ?? 'businesses',
      title: r.title,
      category: r.category,
      truthState: 'UNVERIFIED' as const,
      placeLabel: r.placeLabel, lat: r.lat, lon: r.lon,
      source: r.source, recordedAt: r.recordedAt, foundBy: 'UNASSIGNED',
    })),
  };
}

// ------------------------------------------------------------ derive
export function deriveUniversalDashboard(
  input: UniversalDashboardInput = {},
  options: UniversalDashboardOptions = {},
  storeFilter: string | null = null,
): UniversalDashboard {
  const nowMs = options.nowIso && validTs(options.nowIso)
    ? Date.parse(options.nowIso) : Date.now();
  const monthKey = options.monthKey && /^\d{4}-\d{2}$/.test(options.monthKey)
    ? options.monthKey : new Date(nowMs).toISOString().slice(0, 7);
  const feedLimit = Math.max(1, options.feedLimit ?? 20);

  const { stores: effective, rejected: futureRejected } = effectiveStores(input.futureStores);
  const storeIds = new Set(effective.map((s) => s.id));
  const storeLabel = (id: string | null | undefined) =>
    effective.find((s) => s.id === id)?.label ?? 'All stores';
  const reasons: string[] = [...futureRejected];

  const opps = accept('opportunity', input.opportunities, storeIds, true, reasons);
  const earnings = accept('earning', input.earnings, storeIds, true, reasons);
  const streams = accept('income-stream', input.incomeStreams, storeIds, true, reasons);
  const alerts = accept('risk-alert', input.riskAlerts, storeIds, true, reasons);
  const discoveries = accept('bot-discovery', input.botDiscoveries, storeIds, true, reasons);
  const businesses = accept('business', input.businesses, storeIds, true, reasons);
  const locations = accept('location', input.locations, storeIds, false, reasons);
  const events = accept('feed-event', input.events, storeIds, false, reasons);

  // ---- Global Command Deck metrics (recorded-only) ----
  const verifiedOpps = opps?.filter((r) => r.truthState === 'VERIFIED') ?? null;
  const monthly = earningsTotal(
    earnings === null ? null : earnings.filter((r) => monthOf(r) === monthKey));
  const lifetime = earningsTotal(earnings);

  const riskFromEvents = events?.filter((e) => e.feed === 'risk') ?? null;
  const confirmedActive = alerts
    ? alerts.filter((a) => a.state === 'CONFIRMED_ACTIVE').length
    : riskFromEvents
      ? riskFromEvents.filter((e) => e.riskState === 'CONFIRMED_ACTIVE').length
      : null;
  const riskBand: RiskBand = confirmedActive === null ? 'UNKNOWN'
    : confirmedActive > 0 ? 'CRITICAL_CONFIRMED'
    : (alerts?.some((a) => a.state === 'WATCH' || a.state === 'UNCONFIRMED')
      || riskFromEvents?.some((e) => e.riskState === 'WATCH' || e.riskState === 'UNCONFIRMED'))
      ? 'WATCH' : 'NO_RECORDED_RISK';

  const botDiscoveryCount = discoveries
    ? discoveries.length
    : events?.some((e) => e.feed === 'bot-activity')
      ? events.filter((e) => e.feed === 'bot-activity').length
      : opps
        ? opps.filter((r) => r.foundBy !== 'UNASSIGNED').length
        : null;

  const businessCount = businesses
    ? businesses.length
    : opps?.some((r) => r.businessId)
      ? new Set(opps.map((r) => r.businessId).filter(Boolean)).size
      : null;

  const locationKeys = new Set<string>();
  if (locations) for (const l of locations) locationKeys.add(l.id);
  else {
    for (const r of opps ?? []) {
      if (validLat(r.lat) && validLon(r.lon)) locationKeys.add(`${r.lat},${r.lon}`);
      else if (r.placeLabel?.trim()) locationKeys.add(r.placeLabel.trim().toLowerCase());
    }
    for (const b of businesses ?? []) {
      if (validLat(b.lat) && validLon(b.lon)) locationKeys.add(`${b.lat},${b.lon}`);
      else if (b.placeLabel?.trim()) locationKeys.add(b.placeLabel.trim().toLowerCase());
    }
  }
  const locationCount = locations || opps || businesses ? locationKeys.size : null;

  const metrics: DashboardMetric[] = [
    countMetric('total-opportunities', 'Total Opportunities',
      opps ? opps.length : null,
      opps ? 'Recorded opportunities across all stores (UNVERIFIED unless marked VERIFIED).'
        : 'No recorded opportunity registry connected — UNKNOWN, never zero.',
      evidenceBand(opps)),
    countMetric('verified-opportunities', 'Verified Opportunities',
      verifiedOpps ? verifiedOpps.length : null,
      verifiedOpps
        ? 'Only records whose truthState is VERIFIED with provenance; discovery alone never verifies.'
        : 'UNKNOWN — verification state is unmeasured without a recorded registry.',
      evidenceBand(verifiedOpps)),
    countMetric('watchlisted', 'Watchlisted',
      opps ? opps.filter((r) => r.watchlisted).length : null,
      opps ? 'Recorded watchlist flags on recorded opportunities.'
        : 'UNKNOWN — no recorded watchlist state connected.',
      evidenceBand(opps)),
    countMetric('active-income-streams', 'Active Income Streams',
      streams ? streams.filter((s) => s.state === 'ACTIVE').length : null,
      streams ? 'Recorded streams in ACTIVE state; paused/ended/unknown never counted as active.'
        : 'UNKNOWN — no recorded income-stream registry; activity is never inferred from earnings.',
      evidenceBand(streams)),
    {
      id: 'monthly-earnings', label: `Monthly Earnings (${monthKey})`,
      state: monthly.value === null ? 'NO_DATA' : 'MEASURED',
      value: monthly.value,
      display: monthly.value === null ? 'UNKNOWN' : `${money(monthly.value)} net`,
      detail: monthly.detail, evidenceBand: evidenceBand(earnings),
      confidenceClass: monthly.confidence,
    },
    {
      id: 'lifetime-earnings', label: 'Lifetime Earnings',
      state: lifetime.value === null ? 'NO_DATA' : 'MEASURED',
      value: lifetime.value,
      display: lifetime.value === null ? 'UNKNOWN' : `${money(lifetime.value)} net`,
      detail: lifetime.detail, evidenceBand: evidenceBand(earnings),
      confidenceClass: lifetime.confidence,
    },
    countMetric('risk-alerts', 'Risk Alerts', confirmedActive,
      confirmedActive === null
        ? 'UNKNOWN — no recorded risk registry or risk feed connected.'
        : confirmedActive > 0
          ? 'CONFIRMED + ACTIVE alerts only — the only state permitted red.'
          : 'No CONFIRMED + ACTIVE alert recorded. Watch/unconfirmed items stay amber, never red.',
      evidenceBand(alerts ?? riskFromEvents), { alertBand: riskBand }),
    countMetric('bot-discoveries', 'Bot Discoveries', botDiscoveryCount,
      botDiscoveryCount === null
        ? 'UNKNOWN — no recorded discovery registry, bot-activity feed, or bot-found opportunity.'
        : 'Recorded discoveries attributed to STAR / a canonical Tribe principal. No live bot activity is claimed.',
      evidenceBand(discoveries ?? opps)),
    countMetric('businesses-tracked', 'Businesses Tracked', businessCount,
      businessCount === null
        ? 'UNKNOWN — no recorded business registry or business-linked opportunity.'
        : 'Recorded businesses (or distinct business links on recorded opportunities).',
      evidenceBand(businesses ?? opps)),
    countMetric('locations-tracked', 'Locations Tracked', locationCount,
      locationCount === null
        ? 'UNKNOWN — no recorded location/opportunity/business registry connected.'
        : 'Distinct recorded locations. D4 NEVER lanes contribute no pins; see map pin state.',
      evidenceBand(locations ?? opps ?? businesses)),
  ];

  // ---- Per-store summaries ----
  const storeSummaries: StoreSummary[] = effective.map((store) => {
    const sOpps = opps ? opps.filter((r) => r.storeId === store.id) : null;
    const sEarnings = earnings ? earnings.filter((r) => r.storeId === store.id) : null;
    const sMonthly = earningsTotal(
      sEarnings === null ? null : sEarnings.filter((r) => monthOf(r) === monthKey));
    const sLifetime = earningsTotal(sEarnings);
    const sAlerts = alerts ? alerts.filter((a) => a.storeId === store.id) : null;
    const sRisk: RiskBand = sAlerts === null ? 'UNKNOWN'
      : sAlerts.some((a) => a.state === 'CONFIRMED_ACTIVE') ? 'CRITICAL_CONFIRMED'
      : sAlerts.some((a) => a.state === 'WATCH' || a.state === 'UNCONFIRMED') ? 'WATCH'
      : 'NO_RECORDED_RISK';
    const stamps = [
      ...(sOpps ?? []), ...(sEarnings ?? []), ...(sAlerts ?? []),
      ...(discoveries?.filter((d) => d.storeId === store.id) ?? []),
      ...(businesses?.filter((b) => b.storeId === store.id) ?? []),
    ].map((r) => r.recordedAt).sort();
    const lastRecordedAt = stamps.length ? stamps[stamps.length - 1] : null;
    const foundByPrincipals = [...new Set(
      (sOpps ?? []).map((r) => r.foundBy).filter((f) => f !== 'UNASSIGNED'))];
    const recorded = (sOpps?.length ?? 0) + (sEarnings?.length ?? 0) > 0;
    return {
      store,
      state: recorded ? 'RECORDED' : 'NO_DATA',
      opportunities: sOpps ? sOpps.length : null,
      verifiedOpportunities: sOpps
        ? sOpps.filter((r) => r.truthState === 'VERIFIED').length : null,
      watchlisted: sOpps ? sOpps.filter((r) => r.watchlisted).length : null,
      monthlyEarningsUsd: sMonthly.value,
      monthlyConfidence: sMonthly.confidence,
      lifetimeEarningsUsd: sLifetime.value,
      lifetimeConfidence: sLifetime.confidence,
      riskBand: sRisk,
      evidenceBand: evidenceBand(sOpps ?? sEarnings),
      freshness: freshnessBand(lastRecordedAt, nowMs),
      lastRecordedAt,
      foundByPrincipals,
      detail: recorded
        ? `${sOpps?.length ?? 0} recorded opportunit${(sOpps?.length ?? 0) === 1 ? 'y' : 'ies'}; earnings ${sLifetime.value === null ? 'UNKNOWN (no sourced realized net amount)' : `${money(sLifetime.value)} net lifetime (${sLifetime.confidence})`}.`
        : `NO_DATA — nothing recorded for ${store.label} yet. ${store.note}`,
    };
  });

  // ---- Feeds (recorded events only, provenance on every item) ----
  const toItem = (
    feed: DashboardFeedId, id: string, storeId: string | null,
    title: string, detail: string, r: Provenance,
    confidenceClass: DashboardConfidenceClass | null = null,
    riskState: DashboardRiskAlert['state'] | null = null,
  ): DashboardFeedItem => ({
    id, feed, storeId, storeLabel: storeLabel(storeId), title, detail,
    recordedAt: r.recordedAt, source: r.source, foundBy: r.foundBy,
    confidenceClass, riskState, freshness: freshnessBand(r.recordedAt, nowMs),
  });

  const feedDefs: Array<{
    id: DashboardFeedId; label: string;
    items: DashboardFeedItem[] | null; empty: string;
  }> = [
    {
      id: 'opportunity', label: 'Opportunity Feed',
      items: events
        ? events.filter((e) => e.feed === 'opportunity').map((e) =>
          toItem('opportunity', e.id, e.storeId ?? null, e.title, e.detail ?? '', e, e.confidenceClass ?? null))
        : opps
          ? opps.map((r) => toItem('opportunity', r.id, r.storeId, r.title,
            `${r.category ? `${r.category} · ` : ''}${r.truthState}${r.watchlisted ? ' · WATCHLISTED' : ''}`, r))
          : null,
      empty: 'NO_RECORDED_EVENTS — no recorded opportunity yet. Discovery records one with provenance; nothing is streamed in to fill the feed.',
    },
    {
      id: 'earnings', label: 'Earnings Feed',
      items: events
        ? events.filter((e) => e.feed === 'earnings').map((e) =>
          toItem('earnings', e.id, e.storeId ?? null, e.title,
            e.detail ?? (e.netAmountUsd == null ? 'Net amount UNKNOWN — never $0.' : `${money(e.netAmountUsd)} net recorded.`),
            e, e.confidenceClass ?? null))
        : earnings
          ? earnings.map((r) => toItem('earnings', r.id, r.storeId, r.title,
            r.netAmountUsd === null
              ? `Net amount UNKNOWN (${r.confidenceClass}, ${r.realization}) — never $0.`
              : `${money(r.netAmountUsd)} net (${r.confidenceClass}, ${r.realization}).`,
            r, r.confidenceClass))
          : null,
      empty: 'NO_RECORDED_EVENTS — no recorded earning yet. Projected/simulated amounts would be labelled as such and never counted as earnings.',
    },
    {
      id: 'risk', label: 'Risk Feed',
      items: events
        ? events.filter((e) => e.feed === 'risk').map((e) =>
          toItem('risk', e.id, e.storeId ?? null, e.title, e.detail ?? (e.riskState ?? 'UNCONFIRMED'), e, null, e.riskState ?? null))
        : alerts
          ? alerts.map((a) => toItem('risk', a.id, a.storeId, a.title,
            `${a.state} · severity band ${a.severityBand} (qualitative, never a numeric score).`, a, null, a.state))
          : null,
      empty: 'NO_RECORDED_EVENTS — no recorded risk alert. Absence of a feed is never rendered as all-clear green.',
    },
    {
      id: 'bot-activity', label: 'Bot Activity Feed',
      items: events
        ? events.filter((e) => e.feed === 'bot-activity').map((e) =>
          toItem('bot-activity', e.id, e.storeId ?? null, e.title, e.detail ?? '', e))
        : discoveries
          ? discoveries.map((d) => toItem('bot-activity', d.id, d.storeId, d.title,
            `Discovered by ${d.foundBy}${d.assignmentRole ? ` (assignment: ${d.assignmentRole})` : ''}. Recorded discovery — no live activity claimed.`, d))
          : opps
            ? opps.filter((r) => r.foundBy !== 'UNASSIGNED').map((r) =>
              toItem('bot-activity', r.id, r.storeId, r.title,
                `Found by ${r.foundBy}${r.assignmentRole ? ` (assignment: ${r.assignmentRole})` : ''}. Recorded find — no live activity claimed.`, r))
            : null,
      empty: 'NO_RECORDED_EVENTS — no recorded bot discovery yet. STAR and the Tribe watch/analyze/prepare only; activity is never fabricated.',
    },
  ];

  const feeds: DashboardFeed[] = feedDefs.map((f) => {
    if (f.items === null) {
      return {
        id: f.id, label: f.label, state: 'NOT_CONNECTED' as const,
        totalRecorded: null, items: [],
        emptyMessage: `NOT_CONNECTED — no recorded source for the ${f.label} yet. ${f.empty}`,
      };
    }
    const sorted = [...f.items].sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
    return {
      id: f.id, label: f.label,
      state: sorted.length ? 'RECORDED_EVENTS' as const : 'NO_RECORDED_EVENTS' as const,
      totalRecorded: sorted.length,
      items: sorted.slice(0, feedLimit),
      emptyMessage: f.empty,
    };
  });

  const map = deriveMapPanelState(input, storeFilter);
  const totalOpp = metrics.find((m) => m.id === 'total-opportunities');
  const starLine = totalOpp?.value === null || totalOpp?.value === undefined
    ? 'STAR: Universal Dashboard is recorded-only and nothing is recorded across the stores yet — he reports UNKNOWN / NO_DATA rather than inventing a command deck. Execution DISABLED; Daniel decides and tap-signs.'
    : `STAR: ${totalOpp.value} recorded opportunit${totalOpp.value === 1 ? 'y' : 'ies'} across ${effective.length} stores; lifetime earnings ${lifetime.value === null ? 'UNKNOWN (no sourced realized net amount)' : `${money(lifetime.value)} net (${lifetime.confidence})`}; risk ${riskBand}. He watches and prepares — execution DISABLED, Daniel tap-signs.`;

  return {
    executionState: UNIVERSAL_DASHBOARD_EXECUTION_STATE,
    law: UNIVERSAL_DASHBOARD_LAW,
    monthKey, metrics, stores: storeSummaries, feeds, map,
    rejectedRecords: reasons.length,
    rejectionReasons: reasons,
    starLine,
  };
}

// ------------------------------------------------------------ validator
export const REQUIRED_STORE_IDS = [
  'gold', 'silver', 'diamonds', 'affiliate', 'ai-services', 'real-estate',
  'gift-cards', 'cashback', 'e-commerce', 'collectibles', 'jobs',
  'businesses', 'crypto-earnings',
] as const;

export function universalDashboardViolations(): string[] {
  const v: string[] = [];
  const ids = UNIVERSAL_STORES.map((s) => s.id);
  for (const id of REQUIRED_STORE_IDS) if (!ids.includes(id)) v.push(`missing-store-${id}`);
  if (new Set(ids).size !== ids.length) v.push('duplicate-store-ids');
  if (TRIBE_PRINCIPALS.length !== 12) v.push('tribe-count-not-12');
  if (CANONICAL_FOUND_BY.length !== 14) v.push('found-by-not-star-plus-12-plus-unassigned');
  const empty = deriveUniversalDashboard({}, { nowIso: '2026-12-13T00:00:00Z' });
  if (empty.metrics.length !== 10) v.push('command-deck-not-10-metrics');
  if (empty.metrics.some((m) => m.value !== null)) v.push('empty-input-invented-a-value');
  if (empty.feeds.some((f) => f.state !== 'NOT_CONNECTED')) v.push('empty-input-feed-not-honest');
  if (empty.map.pinState !== 'UNKNOWN' || empty.map.pins.length !== 0) v.push('empty-input-map-not-unknown');
  if (empty.stores.some((s) => s.state !== 'NO_DATA')) v.push('empty-input-store-not-no-data');
  const crypto = UNIVERSAL_STORES.find((s) => s.id === 'crypto-earnings');
  if (crypto?.locationRule !== 'NEVER') v.push('crypto-earnings-must-never-pin');
  return v;
}
