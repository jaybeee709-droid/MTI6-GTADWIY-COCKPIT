/**
 * Mobile depth census + honesty cross-tab (Wave 14, 2026-12-16).
 *
 * Wave 10 derived the shell-state census beyond parity 25/25.
 * This module cross-tabulates that census by navigation target
 * (tab vs stack), audits registry integrity (unique ids,
 * titles and targets, non-empty subtitles), and re-derives the
 * honesty partition so no state can be rounded up: gap states
 * (NOT_CONNECTED / UNAVAILABLE / DISABLED) are present-not-live,
 * UNKNOWN / UNVERIFIED are unproven-not-live, and LIVE /
 * VERIFIED / DEMO / STALE shell states would be flagged as
 * drift if they ever appeared without measured evidence.
 * Parity stays 25/25 structure; depth is what this census
 * measures, and it measures shell honesty only.
 *
 * Pure derivation: fetches nothing, connects nothing, writes
 * no store, spawns no worker. Device proof (Galaxy install,
 * restart persistence, rendered 360px) is Daniel's and stays
 * UNMEASURED here. Execution stays DISABLED; no provider key
 * lives on device.
 */
import { sections, type SectionDef } from './sections';
import { mobileDepthCensus, mobileDepthViolations } from './depthBeyondParity';

export const MOBILE_DEPTH_CENSUS_CHECKED_AT = '2026-12-16';
export const MOBILE_DEPTH_CENSUS_EXECUTION = 'DISABLED' as const;
export const MOBILE_DEPTH_CENSUS_CAN_EXECUTE = false as const;
/** Canonical section count parity is measured against. */
export const MOBILE_PARITY_EXPECTED_SECTIONS = 25;

const GAP_STATES = new Set(['NOT_CONNECTED', 'UNAVAILABLE', 'DISABLED']);
const UNPROVEN_STATES = new Set(['UNKNOWN', 'UNVERIFIED']);
/** Shell states that would claim measured/live depth; none is
 *  present in the registry, and any appearance is drift until
 *  a measured-evidence wave separately authorizes it. */
const CLAIM_STATES = new Set(['LIVE', 'VERIFIED', 'DEMO', 'STALE']);

export interface MobileDepthCrossTabRow {
  state: string;
  tab: number;
  stack: number;
  total: number;
  honesty: 'GAP_PRESENT_NOT_LIVE' | 'UNPROVEN_NOT_LIVE' | 'CLAIM_STATE_DRIFT';
}

export interface MobileDepthCensusWave14 {
  checkedAt: string;
  execution: 'DISABLED';
  canExecute: false;
  sectionsTotal: number;
  parityExpected: number;
  /** Derived parity label, e.g. '25/25'; drift if total moves. */
  parityLabel: string;
  parityPreserved: boolean;
  crossTab: MobileDepthCrossTabRow[];
  gapSections: number;
  unprovenSections: number;
  claimStateSections: number;
  /** Gap share of sections in [0,1]; shape only, never a score. */
  gapShare: number;
  registryIntegrity: {
    uniqueIds: boolean;
    uniqueTitles: boolean;
    uniqueTargets: boolean;
    subtitlesPresent: boolean;
    glyphsPresent: boolean;
  };
  dimensionsTotal: number;
  dimensionsOwnerGated: number;
  nextStepsTotal: number;
  nextStepsOwnerGated: number;
  deviceProofState: string;
  note: string;
}

const targetKey = (s: SectionDef): string =>
  s.target.kind === 'tab' ? `tab:${s.target.tab}` : `stack:${s.target.screen}`;

export function mobileDepthCensusWave14(
  registry: SectionDef[] = sections,
): MobileDepthCensusWave14 {
  const byState = new Map<string, MobileDepthCrossTabRow>();
  for (const s of registry) {
    const row = byState.get(s.state) ?? {
      state: s.state, tab: 0, stack: 0, total: 0,
      honesty: GAP_STATES.has(s.state)
        ? 'GAP_PRESENT_NOT_LIVE' as const
        : UNPROVEN_STATES.has(s.state)
          ? 'UNPROVEN_NOT_LIVE' as const
          : 'CLAIM_STATE_DRIFT' as const,
    };
    if (s.target.kind === 'tab') row.tab += 1; else row.stack += 1;
    row.total += 1;
    byState.set(s.state, row);
  }
  const crossTab = [...byState.values()]
    .sort((a, b) => a.state.localeCompare(b.state));
  const gapSections = registry.filter((s) => GAP_STATES.has(s.state)).length;
  const unprovenSections = registry
    .filter((s) => UNPROVEN_STATES.has(s.state)).length;
  const claimStateSections = registry
    .filter((s) => CLAIM_STATES.has(s.state)).length;
  const depth = mobileDepthCensus(registry);
  const unique = (xs: string[]) => new Set(xs).size === xs.length;
  return {
    checkedAt: MOBILE_DEPTH_CENSUS_CHECKED_AT,
    execution: MOBILE_DEPTH_CENSUS_EXECUTION,
    canExecute: MOBILE_DEPTH_CENSUS_CAN_EXECUTE,
    sectionsTotal: registry.length,
    parityExpected: MOBILE_PARITY_EXPECTED_SECTIONS,
    parityLabel: `${registry.length}/${MOBILE_PARITY_EXPECTED_SECTIONS}`,
    parityPreserved: registry.length === MOBILE_PARITY_EXPECTED_SECTIONS,
    crossTab,
    gapSections,
    unprovenSections,
    claimStateSections,
    gapShare: registry.length ? gapSections / registry.length : 0,
    registryIntegrity: {
      uniqueIds: unique(registry.map((s) => s.id)),
      uniqueTitles: unique(registry.map((s) => s.title)),
      uniqueTargets: unique(registry.map(targetKey)),
      subtitlesPresent: registry.every((s) => s.subtitle.trim().length > 0),
      glyphsPresent: registry.every((s) => s.glyph.trim().length > 0),
    },
    dimensionsTotal: depth.dimensions.length,
    dimensionsOwnerGated: depth.dimensions.filter((d) => d.ownerGated).length,
    nextStepsTotal: depth.nextDepthSteps.length,
    nextStepsOwnerGated: depth.nextDepthSteps.filter((s) => s.ownerGated).length,
    deviceProofState: depth.dimensions
      .find((d) => d.id === 'device-proof')?.state ?? 'UNKNOWN',
    note: 'Depth census cross-tab: parity 25/25 is structure; gap sections are present not live, UNKNOWN/UNVERIFIED sections are unproven not live, and no LIVE/VERIFIED shell state is claimed. Device proof UNMEASURED, execution DISABLED. No state is rounded up.',
  };
}

/** Self-check: returns problems; empty means the census is
 *  internally honest (cross-tab sums, honesty partition,
 *  registry integrity, parity, gates). Chains the Wave 10
 *  depth violations so drift at either level surfaces. */
export function mobileDepthCensusWave14Violations(
  census: MobileDepthCensusWave14 = mobileDepthCensusWave14(),
  registry: SectionDef[] = sections,
): string[] {
  const bad: string[] = mobileDepthViolations(
    mobileDepthCensus(registry), registry,
  ).map((v) => `wave10:${v}`);
  if (census.execution !== 'DISABLED' || census.canExecute !== false)
    bad.push('execution-surface');
  if (census.sectionsTotal !== registry.length) bad.push('sections-total-drift');
  if (census.parityPreserved !==
      (registry.length === MOBILE_PARITY_EXPECTED_SECTIONS))
    bad.push('parity-label-drift');
  if (census.crossTab.reduce((a, r) => a + r.total, 0) !== census.sectionsTotal)
    bad.push('cross-tab-total-sum');
  for (const row of census.crossTab) {
    if (row.tab + row.stack !== row.total)
      bad.push(`${row.state}:cross-tab-target-sum`);
    const expected = GAP_STATES.has(row.state)
      ? 'GAP_PRESENT_NOT_LIVE'
      : UNPROVEN_STATES.has(row.state)
        ? 'UNPROVEN_NOT_LIVE' : 'CLAIM_STATE_DRIFT';
    if (row.honesty !== expected) bad.push(`${row.state}:honesty-label-drift`);
    if (row.total !== registry.filter((s) => s.state === row.state).length)
      bad.push(`${row.state}:cross-tab-count-drift`);
  }
  if (census.gapSections + census.unprovenSections +
      census.claimStateSections !== census.sectionsTotal)
    bad.push('honesty-partition-sum');
  if (census.claimStateSections > 0) bad.push('claim-state-present');
  if (census.gapShare < 0 || census.gapShare > 1) bad.push('gap-share-range');
  const ri = census.registryIntegrity;
  if (!ri.uniqueIds) bad.push('registry-ids-not-unique');
  if (!ri.uniqueTitles) bad.push('registry-titles-not-unique');
  if (!ri.uniqueTargets) bad.push('registry-targets-not-unique');
  if (!ri.subtitlesPresent) bad.push('registry-subtitle-missing');
  if (!ri.glyphsPresent) bad.push('registry-glyph-missing');
  if (census.deviceProofState !== 'UNMEASURED')
    bad.push('device-proof-not-unmeasured');
  if (census.dimensionsOwnerGated > census.dimensionsTotal ||
      census.nextStepsOwnerGated > census.nextStepsTotal)
    bad.push('owner-gated-count-exceeds-total');
  if (/persistence (is )?proven|installed on (the|his|Daniel's) Galaxy/i.test(census.note))
    bad.push('device-proof-overclaim');
  return bad;
}
