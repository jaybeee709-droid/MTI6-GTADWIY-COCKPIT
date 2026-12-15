/* Beacon derivation — ONE home (2026-12-15, Lane 35).
 * Earnings-map Opportunity Mode, City Mode, and Opportunity
 * Constellation all derive beacons here, from recorded
 * opportunities only (earnings-world.ts). No surface classifies
 * on its own: classifyBeacon() is the single recorded-evidence
 * rule, and every count/cluster below is built from it.
 * Honesty law: every record is UNVERIFIED today, so every
 * beacon is blue RESEARCHING. Green verified-active, gold
 * high-potential, purple STAR-recommended, and red
 * verified-risk require recorded evidence WITH provenance
 * (source + recordedAt) on the record itself — absent that,
 * they read NONE_RECORDED, never invented. City clusters exist
 * only where recorded pins cluster; no city is ever invented. */
import { hasRecordProvenance, pinForRecord, type EarningsOpportunity } from './earnings-world';

export type BeaconClassId =
  | 'verified-active' | 'high-potential' | 'researching'
  | 'star-recommended' | 'verified-risk';

export interface BeaconClass {
  id: BeaconClassId; label: string; color: string; evidence: string;
}

/** Colour law: green verified only, gold recorded high
 *  potential, blue researching, purple STAR recorded
 *  recommendation, red verified risk only. */
export const BEACON_CLASSES: BeaconClass[] = [
  { id: 'verified-active', label: 'Verified Active', color: '#32D74B', evidence: 'Requires owner-verified active record — none exists; records are UNVERIFIED.' },
  { id: 'high-potential', label: 'High Potential', color: '#D9A441', evidence: 'Requires recorded potential assessment with dimensions — not recorded yet.' },
  { id: 'researching', label: 'Researching', color: '#00B7FF', evidence: 'Recorded opportunity, UNVERIFIED — the only beacon class that can exist today.' },
  { id: 'star-recommended', label: 'STAR Recommended', color: '#8B5CFF', evidence: 'Requires a recorded STAR recommendation — none recorded yet.' },
  { id: 'verified-risk', label: 'Verified Risk', color: '#FF3B30', evidence: 'Requires verified active risk evidence — none recorded; red never decorates.' },
];

/** Recorded evidence that may one day lift a beacon out of
 *  RESEARCHING. Each claim needs provenance or it does not
 *  count. No producer writes these fields yet. */
export interface BeaconEvidence {
  source: string;
  recordedAt: string;
}
export type BeaconRecord = EarningsOpportunity & {
  verification?: BeaconEvidence & { active: boolean };
  potential?: BeaconEvidence & { dimensions: string[] };
  starRecommendation?: BeaconEvidence;
  riskEvidence?: BeaconEvidence & { verifiedActive: boolean };
};

/* D5: beacon evidence passes the SAME provenance gate as pins
 * (hasRecordProvenance) — one rule, every surface. */
const hasProvenance = (e?: BeaconEvidence): boolean => hasRecordProvenance(e);

/** THE classification rule — recorded evidence only, strongest
 *  honest class wins; anything unproven stays RESEARCHING. */
export function classifyBeacon(rec: BeaconRecord): BeaconClassId {
  if (hasProvenance(rec.riskEvidence) && rec.riskEvidence!.verifiedActive)
    return 'verified-risk';
  if (hasProvenance(rec.verification) && rec.verification!.active)
    return 'verified-active';
  if (hasProvenance(rec.starRecommendation)) return 'star-recommended';
  if (hasProvenance(rec.potential) && rec.potential!.dimensions.length > 0)
    return 'high-potential';
  return 'researching';
}

export const BEACON_CLASS_BY_ID: Record<BeaconClassId, BeaconClass> =
  Object.fromEntries(BEACON_CLASSES.map((c) => [c.id, c])) as Record<BeaconClassId, BeaconClass>;

/** D1: a pin's colour IS its beacon class colour — never its
 *  D4 location rule. Gold reaches a pin only as High Potential
 *  with recorded potential evidence + provenance; an UNVERIFIED
 *  place-bound record pins blue RESEARCHING like every other. */
export function beaconColorFor(rec: BeaconRecord): string {
  return BEACON_CLASS_BY_ID[classifyBeacon(rec)].color;
}

export type BeaconByClass = Record<BeaconClassId, number>;
const emptyByClass = (): BeaconByClass => ({
  'verified-active': 0, 'high-potential': 0, researching: 0,
  'star-recommended': 0, 'verified-risk': 0,
});

export interface BeaconCounts {
  total: number; pinned: number;
  byClass: BeaconByClass;
  /** Classes with zero recorded evidence, named honestly. */
  noneRecorded: BeaconClassId[];
}

/** Opportunity Mode counts — derived only from recorded
 *  opportunities via classifyBeacon(). */
export function deriveBeacons(records: BeaconRecord[]): BeaconCounts {
  const byClass = emptyByClass();
  for (const r of records) byClass[classifyBeacon(r)] += 1;
  return {
    total: records.length,
    pinned: records.filter((r) => pinForRecord(r)).length,
    byClass,
    noneRecorded: BEACON_CLASSES.filter((c) => byClass[c.id] === 0).map((c) => c.id),
  };
}

export interface CityBeaconCluster {
  /** Recorded place label, or recorded coordinates — never invented. */
  label: string;
  total: number;
  byClass: BeaconByClass;
  recordIds: string[];
}
export interface CityBeacons {
  clusters: CityBeaconCluster[];
  /** Recorded opportunities with no honest pin (D4 / no location). */
  unpinned: number;
}

/** City Mode — mini-worlds only where recorded pins cluster.
 *  Same classifyBeacon() rule as Opportunity Mode; a record
 *  with no pin belongs to no city. */
export function deriveCityBeacons(records: BeaconRecord[]): CityBeacons {
  const byLabel = new Map<string, CityBeaconCluster>();
  let unpinned = 0;
  for (const r of records) {
    const pin = pinForRecord(r);
    if (!pin) { unpinned += 1; continue; }
    const label = r.placeLabel?.trim() || `${pin.lat.toFixed(2)}, ${pin.lon.toFixed(2)}`;
    let cluster = byLabel.get(label);
    if (!cluster) {
      cluster = { label, total: 0, byClass: emptyByClass(), recordIds: [] };
      byLabel.set(label, cluster);
    }
    cluster.total += 1;
    cluster.byClass[classifyBeacon(r)] += 1;
    cluster.recordIds.push(r.id);
  }
  return {
    clusters: [...byLabel.values()].sort((a, b) => b.total - a.total || a.label.localeCompare(b.label)),
    unpinned,
  };
}

export interface ConstellationCluster {
  category: string;
  total: number;
  pinned: number;
  byClass: BeaconByClass;
}

/** Opportunity Constellation — recorded opportunities as
 *  stars, recorded categories as clusters, same rule. */
export function deriveConstellationBeacons(records: BeaconRecord[]): ConstellationCluster[] {
  const byCategory = new Map<string, ConstellationCluster>();
  for (const r of records) {
    let cluster = byCategory.get(r.category);
    if (!cluster) {
      cluster = { category: r.category, total: 0, pinned: 0, byClass: emptyByClass() };
      byCategory.set(r.category, cluster);
    }
    cluster.total += 1;
    if (pinForRecord(r)) cluster.pinned += 1;
    cluster.byClass[classifyBeacon(r)] += 1;
  }
  return [...byCategory.values()].sort((a, b) => b.total - a.total || a.category.localeCompare(b.category));
}

/* Intel-fabric feed: beacon state as ranking components (same
 * five-component shape intel-fabric ranks by), provenance named
 * on each. No single score; a component with no recorded
 * evidence reads UNKNOWN, never zero. Prepare/rank only —
 * CAN_EXECUTE=false, nothing here executes or joins. */
export type BeaconIntelState = 'STRONG' | 'MODERATE' | 'WEAK' | 'UNKNOWN' | 'BLOCKED';
export interface BeaconIntelComponent { state: BeaconIntelState; evidence: string }
export interface BeaconIntelComponents {
  profitability: BeaconIntelComponent;
  reliability: BeaconIntelComponent;
  risk: BeaconIntelComponent;
  effort: BeaconIntelComponent;
  hardware: BeaconIntelComponent;
  provenance: string;
}
export function beaconIntelComponents(records: BeaconRecord[]): BeaconIntelComponents {
  const counts = deriveBeacons(records);
  const sources = [...new Set(records.filter(hasRecordProvenance).map((r) => r.source.trim()))];
  const provenance = records.length === 0
    ? 'NO_DATA — no recorded opportunities; components UNKNOWN, never zero.'
    : `${counts.total} recorded opportunit${counts.total === 1 ? 'y' : 'ies'} (UNVERIFIED), `
      + `${counts.pinned} pinned through the D5 provenance gate; sources: ${sources.join(', ') || 'NONE_RECORDED'}.`;
  const hp = counts.byClass['high-potential'];
  const va = counts.byClass['verified-active'];
  const vr = counts.byClass['verified-risk'];
  return {
    profitability: hp > 0
      ? { state: 'MODERATE', evidence: `${hp} High Potential beacon(s) with recorded potential dimensions + provenance; amount UNKNOWN until a payout is recorded.` }
      : { state: 'UNKNOWN', evidence: 'No recorded potential assessment with provenance; profitability UNKNOWN, never $0.' },
    reliability: va > 0
      ? { state: 'MODERATE', evidence: `${va} Verified Active beacon(s) with recorded verification + provenance.` }
      : { state: 'UNKNOWN', evidence: 'Every beacon is UNVERIFIED RESEARCHING today; no recorded payout/verification, reliability UNKNOWN.' },
    risk: vr > 0
      ? { state: 'BLOCKED', evidence: `${vr} Verified Risk beacon(s) — verified active risk evidence with provenance; do not pursue.` }
      : { state: 'UNKNOWN', evidence: 'No verified risk evidence recorded — absence is UNKNOWN, not safe.' },
    effort: { state: 'UNKNOWN', evidence: 'No effort field is recorded on beacon records; UNKNOWN, never zero.' },
    hardware: { state: 'UNKNOWN', evidence: 'No hardware requirement is recorded on beacon records; UNKNOWN, never zero.' },
    provenance,
  };
}

export function beaconHonestyViolations(): string[] {
  const bad: string[] = [];
  if (BEACON_CLASSES.length !== 5) bad.push('beacons-not-5');
  const zero = deriveBeacons([]);
  if (zero.total !== 0 || zero.pinned !== 0 || zero.byClass.researching !== 0)
    bad.push('zero-beacons-not-zero');
  if (!zero.noneRecorded.includes('verified-active') || !zero.noneRecorded.includes('verified-risk'))
    bad.push('verified-classes-not-none-recorded');
  const rec: BeaconRecord = {
    id: 't', category: 'Gig Economy Opportunities', title: 'x', source: 'y',
    recordedAt: '2026-12-14T00:00:00Z', truthState: 'UNVERIFIED', lat: 40, lon: -73,
    placeLabel: 'Recorded Place',
  };
  const one = deriveBeacons([rec]);
  if (one.byClass.researching !== 1 || one.byClass['verified-active'] !== 0 || one.pinned !== 1)
    bad.push('unverified-record-not-researching-only');
  // Evidence without provenance never lifts a class.
  const bare: BeaconRecord = { ...rec, verification: { source: '', recordedAt: '', active: true } };
  if (classifyBeacon(bare) !== 'researching') bad.push('provenance-free-evidence-counted');
  // City + constellation agree with Opportunity Mode totals.
  const city = deriveCityBeacons([rec]);
  if (city.clusters.length !== 1 || city.clusters[0].total !== 1 || city.unpinned !== 0)
    bad.push('city-cluster-disagrees');
  // D1: pin colour follows beacon class — UNVERIFIED pins blue,
  // gold only with recorded potential evidence + provenance.
  if (beaconColorFor(rec) !== '#00B7FF') bad.push('unverified-pin-not-researching-blue');
  const gold: BeaconRecord = { ...rec, potential: { source: 'scout', recordedAt: '2026-12-14T00:00:00Z', dimensions: ['demand'] } };
  if (beaconColorFor(gold) !== '#D9A441') bad.push('high-potential-pin-not-gold');
  const bareGold: BeaconRecord = { ...rec, potential: { source: '', recordedAt: '', dimensions: ['demand'] } };
  if (beaconColorFor(bareGold) === '#D9A441') bad.push('provenance-free-gold-pin');
  // Intel feed: UNKNOWN never zero, provenance named.
  const intel = beaconIntelComponents([]);
  if (intel.profitability.state !== 'UNKNOWN' || !intel.provenance.includes('NO_DATA'))
    bad.push('intel-empty-not-unknown');
  if (beaconIntelComponents([rec]).risk.state !== 'UNKNOWN') bad.push('intel-absence-read-as-safe');
  const star = deriveConstellationBeacons([rec]);
  if (star.length !== 1 || star[0].total !== 1 || star[0].byClass.researching !== 1)
    bad.push('constellation-disagrees');
  return bad;
}
