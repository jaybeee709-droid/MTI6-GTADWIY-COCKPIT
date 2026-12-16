/**
 * Mobile depth beyond parity (Wave 10, 2026-12-15).
 *
 * Parity is closed: 25 canonical sections, dedicated parity
 * 25/25, embedded-only 0, gap 0 (derived in
 * scripts/mobile-parity-matrix.mjs / count-truth-derivation).
 * Parity is STRUCTURE, not depth: a dedicated section whose
 * honest shell state is NOT_CONNECTED is present, not live.
 * This module derives, from the section registry itself, how
 * much of that structure is actually deep — and names the
 * remaining depth work without rounding any state up.
 *
 * Pure derivation: fetches nothing, connects nothing, writes
 * no store, spawns no worker. Device proof (Galaxy install,
 * restart persistence, rendered 360px) is Daniel's and stays
 * UNMEASURED here; storage depth is measured on-device by
 * the Lane B adapter, never asserted from this file.
 * Execution stays DISABLED; no provider key lives on device.
 */
import { sections, type SectionDef } from './sections';

export const MOBILE_DEPTH_CHECKED_AT = '2026-12-15';
export const MOBILE_DEPTH_EXECUTION = 'DISABLED' as const;
export const MOBILE_DEPTH_CAN_EXECUTE = false as const;

export type MobileDepthDimensionState =
  | 'MEASURED_FROM_REGISTRY'
  | 'RECORDED'
  | 'MEASURED_ON_DEVICE_ONLY'
  | 'NOT_CONNECTED'
  | 'UNMEASURED';

export interface MobileDepthDimension {
  id: string;
  title: string;
  state: MobileDepthDimensionState;
  detail: string;
  /** True when closing this dimension needs Daniel's own
   *  device/account step, not another code lane. */
  ownerGated: boolean;
}

export interface MobileDepthCensus {
  checkedAt: string;
  execution: 'DISABLED';
  canExecute: false;
  sectionsTotal: number;
  tabSections: number;
  stackSections: number;
  /** Honest shell-state census, derived — sums to total. */
  byState: { state: string; sections: number }[];
  /** Sections whose shell state admits no live depth yet. */
  depthGapSections: { id: string; title: string; state: string }[];
  /** Sections not in the gap set — still shell states, not
   *  live-data claims (UNVERIFIED/UNKNOWN stay as labelled). */
  nonGapSections: number;
  dimensions: MobileDepthDimension[];
  /** Ordered depth work after parity; owner-gated steps are
   *  flagged, never silently scheduled as code lanes. */
  nextDepthSteps: { id: string; step: string; ownerGated: boolean }[];
  note: string;
}

const GAP_STATES = new Set(['NOT_CONNECTED', 'UNAVAILABLE', 'DISABLED']);

export function mobileDepthCensus(
  registry: SectionDef[] = sections,
): MobileDepthCensus {
  const byStateMap = new Map<string, number>();
  for (const s of registry)
    byStateMap.set(s.state, (byStateMap.get(s.state) ?? 0) + 1);
  const depthGapSections = registry
    .filter((s) => GAP_STATES.has(s.state))
    .map((s) => ({ id: s.id, title: s.title, state: s.state }));
  return {
    checkedAt: MOBILE_DEPTH_CHECKED_AT,
    execution: MOBILE_DEPTH_EXECUTION,
    canExecute: MOBILE_DEPTH_CAN_EXECUTE,
    sectionsTotal: registry.length,
    tabSections: registry.filter((s) => s.target.kind === 'tab').length,
    stackSections: registry.filter((s) => s.target.kind === 'stack').length,
    byState: [...byStateMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([state, count]) => ({ state, sections: count })),
    depthGapSections,
    nonGapSections: registry.length - depthGapSections.length,
    dimensions: [
      {
        id: 'structure-parity', title: 'Section structure (parity)',
        state: 'MEASURED_FROM_REGISTRY', ownerGated: false,
        detail: 'Dedicated section per web world, derived from the registry at render time. Structure present is not data live.',
      },
      {
        id: 'shared-registries', title: 'Shared knowledge-data registries',
        state: 'RECORDED', ownerGated: false,
        detail: 'Panels read the same packages/knowledge-data registries as web (walkthroughs, API tiers, DEX58); recorded truth, live seams NOT_CONNECTED.',
      },
      {
        id: 'storage', title: 'On-device storage (Lane B adapter)',
        state: 'MEASURED_ON_DEVICE_ONLY', ownerGated: true,
        detail: 'kv/records/secrets layer states are measured by the adapter on the device that runs it; PERSISTED_NATIVE only after a measured probe. Galaxy restart proof is Daniel\'s, UNMEASURED here.',
      },
      {
        id: 'live-seams', title: 'Live data seams',
        state: 'NOT_CONNECTED', ownerGated: true,
        detail: 'No mobile live feed is connected by this depth census; a section count never upgrades a seam. Wiring a seam is its own authorized wave.',
      },
      {
        id: 'device-proof', title: 'Galaxy device proof',
        state: 'UNMEASURED', ownerGated: true,
        detail: 'Install, force-stop restart persistence and rendered 360px layout on Daniel\'s Galaxy A14 are unproven until he runs the prep steps; nothing here claims them.',
      },
      {
        id: 'execution', title: 'Financial / worker execution',
        state: 'NOT_CONNECTED', ownerGated: true,
        detail: 'Execution DISABLED, canExecute false, worker runtime NOT_CONNECTED, no provider key on device. Depth never means execution.',
      },
    ],
    nextDepthSteps: [
      { id: 'galaxy-proof', ownerGated: true,
        step: 'Daniel runs the Galaxy prep: development-build install, force-stop restart persistence, rendered 360px check (docs/WAVE9-MOBILE-DEVICE-PREP-2026-12-15.md).' },
      { id: 'evidence-on-mobile', ownerGated: false,
        step: 'Record venture evidence on mobile into the same subject-scoped ledger shape web uses, instead of web-record/mobile-read parity panels.' },
      { id: 'seam-by-seam', ownerGated: true,
        step: 'Wire live seams one authorized provider at a time (fetch-on-demand, provenance labelled); each seam moves its section state only when measured.' },
      { id: 'offline-honesty', ownerGated: false,
        step: 'Offline/stale labelling depth: every panel names data age or UNKNOWN when the device has no connection, never stale-as-current.' },
    ],
    note: 'Depth beyond parity: parity 25/25 is structure; this census derives honest shell states from the registry, names NOT_CONNECTED/UNAVAILABLE sections as depth gaps, and keeps device proof UNMEASURED and execution DISABLED. No state is rounded up to live.',
  };
}

/** Self-check: returns problems; empty means the census is
 *  internally honest (sums, gap partition, gates). */
export function mobileDepthViolations(
  census: MobileDepthCensus = mobileDepthCensus(),
  registry: SectionDef[] = sections,
): string[] {
  const bad: string[] = [];
  if (census.execution !== 'DISABLED' || census.canExecute !== false)
    bad.push('execution-surface');
  if (census.sectionsTotal !== registry.length) bad.push('sections-total-drift');
  if (census.tabSections + census.stackSections !== census.sectionsTotal)
    bad.push('target-kind-sum');
  if (census.byState.reduce((a, r) => a + r.sections, 0) !== census.sectionsTotal)
    bad.push('by-state-sum');
  if (census.depthGapSections.length + census.nonGapSections !== census.sectionsTotal)
    bad.push('gap-partition-sum');
  const gapIds = new Set(census.depthGapSections.map((s) => s.id));
  if (gapIds.size !== census.depthGapSections.length) bad.push('gap-ids-not-unique');
  for (const g of census.depthGapSections) {
    const reg = registry.find((s) => s.id === g.id);
    if (!reg || reg.state !== g.state || !GAP_STATES.has(g.state))
      bad.push(`${g.id}:gap-state-drift`);
  }
  for (const s of registry) {
    if (GAP_STATES.has(s.state) && !gapIds.has(s.id))
      bad.push(`${s.id}:gap-missing`);
  }
  if (!census.dimensions.some((d) => d.id === 'device-proof' && d.state === 'UNMEASURED' && d.ownerGated))
    bad.push('device-proof-not-unmeasured-owner-gated');
  if (!census.dimensions.some((d) => d.id === 'execution' && d.state === 'NOT_CONNECTED'))
    bad.push('execution-dimension');
  if (/persistence (is )?proven|installed on (the|his|Daniel's) Galaxy/i.test(census.note))
    bad.push('device-proof-overclaim');
  return bad;
}
