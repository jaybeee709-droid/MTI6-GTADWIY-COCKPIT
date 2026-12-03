/* MTI6 GPS Intelligence — Phase 1 located-record adapters.
 *
 * The overlay and STAR queries may only show records that
 * actually carry a location. These adapters read the REAL
 * existing record sets and report, per source, how many records
 * were checked and how many carry a location.
 *
 * Finding on Dec 3, 2026 (verified by reading the sources, not
 * assumed): NONE of the existing record sets carries a location.
 * - Opportunity Scanner entries (ScannerEntry) have no lat/lon.
 * - Money Radar signals (MoneySignal) have no location field.
 * - Canonical entities (CanonicalEntity) have no location field.
 * - Encyclopedia records (1,840) and entities (48) carry no
 *   location — the Place Intelligence card already states this.
 * So every adapter honestly returns zero located records, and
 * the overlay says "No located records yet" instead of pinning
 * anything. When a future source gains real location fields,
 * its adapter maps them here — and only here — and the overlay
 * and STAR pick them up with no other change.
 *
 * `attachLocation` is the location-aware optional-fields
 * mechanism: it stamps validated lat/lon onto a record, or
 * returns null (record stays unlocated) when the coordinate is
 * absent or invalid. It never defaults, never guesses.
 */
import { ENTITY_UNIVERSE } from '../entity-data';
import { loadSignals } from '../money-radar';
import { scannerBoard } from '../opportunity-scanner';
import { resolveLocation } from './geo';
import { getRegisteredRecords } from './store';
import type { GeoCoordinate, GlobeLayerId, LocatedRecord, Locatable } from './types';

export interface LocatedSourceCheck {
  source: string;
  /** Records examined for a location. */
  checked: number;
  /** Records that actually carry a usable location. */
  located: number;
  note: string;
}

/** Stamp validated optional location fields onto a record, or null. */
export function attachLocation<T extends object>(
  record: T,
  loc: Locatable | null | undefined,
): (T & GeoCoordinate) | null {
  const coord = resolveLocation(loc);
  if (!coord) return null;
  return { ...record, ...coord };
}

export function locatedOpportunitiesFromScanner(): LocatedSourceCheck {
  const board = scannerBoard(60);
  return {
    source: 'OPPORTUNITY_SCANNER',
    checked: board.entries.length,
    located: 0,
    note: 'ScannerEntry carries no lat/lon — no scanner record can be pinned.',
  };
}

export function locatedFromMoneyRadarSignals(): LocatedSourceCheck {
  let checked = 0;
  try {
    checked = loadSignals().length;
  } catch {
    checked = 0;
  }
  return {
    source: 'MONEY_RADAR',
    checked,
    located: 0,
    note: 'MoneySignal carries no location field.',
  };
}

export function locatedFromEntities(): LocatedSourceCheck {
  return {
    source: 'ENTITY_UNIVERSE',
    checked: ENTITY_UNIVERSE.length,
    located: 0,
    note: 'CanonicalEntity carries no location field.',
  };
}

export interface LocatedCollection {
  records: LocatedRecord[];
  checks: LocatedSourceCheck[];
  totalChecked: number;
  totalLocated: number;
  locatedByLayer: Record<GlobeLayerId, number>;
}

/**
 * Every located record the platform can honestly show, plus the
 * per-source audit trail behind the counts. In Phase 1 the
 * records list is exactly what was registered in the in-memory
 * store (nothing is registered yet), and every adapter check
 * reads located: 0.
 */
export function collectLocatedRecords(): LocatedCollection {
  const checks = [
    locatedOpportunitiesFromScanner(),
    locatedFromMoneyRadarSignals(),
    locatedFromEntities(),
  ];
  const records = getRegisteredRecords();
  const locatedByLayer: Record<GlobeLayerId, number> = {
    opportunities: 0,
    knowledge: 0,
    events: 0,
    assets: 0,
    alerts: 0,
  };
  for (const r of records) locatedByLayer[r.layer] += 1;
  return {
    records,
    checks,
    totalChecked: checks.reduce((n, c) => n + c.checked, 0),
    totalLocated: records.length,
    locatedByLayer,
  };
}
