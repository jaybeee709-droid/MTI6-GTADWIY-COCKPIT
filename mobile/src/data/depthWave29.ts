/**
 * Mobile depth census Wave 29 (2026-12-16): cross-tab joining
 * the Wave 25 depth tiers with the Wave 14 census honesty
 * partition, without changing either.
 *
 * Parity 25/25 is STRUCTURE. This module partitions the 25
 * sections three ways at once — tier (Wave 25) x navigation
 * target (tab/stack) x shell-state honesty class (Wave 14) —
 * and proves the three partitions agree: every section is
 * counted exactly once in each, tier totals match Wave 25,
 * gap/unproven/claim totals match Wave 14, and no section is
 * MEASURED_LIVE without fresh sourced evidence (zero by
 * default). A claim-state shell (LIVE/VERIFIED/DEMO/STALE)
 * is drift, named, never rounded into depth.
 *
 * Device proof stays UNMEASURED/owner-gated (Galaxy A14 5G
 * install, restart persistence, rendered 360px); nothing
 * here claims it. Pure derivation: fetches nothing, connects
 * nothing, writes no store. Execution DISABLED, canExecute
 * false, no provider key on device. No new section; parity
 * 25/25 unchanged.
 */
import { sections, type SectionDef } from './sections';
import {
  mobileDepthWave25, type DepthTier, type SectionDepthEvidence,
} from './depthWave25';
import { mobileDepthCensusWave14 } from './depthCensusWave14';

export const MOBILE_DEPTH_W29_EXECUTION = 'DISABLED' as const;
export const MOBILE_DEPTH_W29_CAN_EXECUTE = false as const;

export type HonestyClass =
  | 'GAP_PRESENT_NOT_LIVE' | 'UNPROVEN_NOT_LIVE' | 'CLAIM_STATE_DRIFT';

const GAP_STATES = new Set(['NOT_CONNECTED', 'UNAVAILABLE', 'DISABLED']);
const UNPROVEN_STATES = new Set(['UNKNOWN', 'UNVERIFIED']);

export interface MobileDepthW29 {
  sectionsTotal: number;
  parity: string;
  parityMaintained: boolean;
  /** Tier x navigation target; rows sum to Wave 25 tiers. */
  tierByTarget: Record<DepthTier, { tab: number; stack: number; total: number }>;
  /** Tier x honesty class; columns sum to Wave 14 partition. */
  tierByHonesty: Record<DepthTier, Record<HonestyClass, number>>;
  honesty: Record<HonestyClass, number>;
  measuredLive: number;
  deviceProof: 'UNMEASURED';
  execution: 'DISABLED';
  canExecute: false;
  defects: string[];
  label: string;
}

function honestyOf(state: string): HonestyClass {
  if (GAP_STATES.has(state)) return 'GAP_PRESENT_NOT_LIVE';
  if (UNPROVEN_STATES.has(state)) return 'UNPROVEN_NOT_LIVE';
  return 'CLAIM_STATE_DRIFT';
}

export function mobileDepthWave29(
  registry: SectionDef[] = sections,
  evidence: SectionDepthEvidence[] = [],
  opts: { nowMs: number; freshnessWindowMs: number } = {
    nowMs: Date.now(), freshnessWindowMs: 7 * 24 * 60 * 60 * 1000,
  },
): MobileDepthW29 {
  const w25 = mobileDepthWave25(registry, evidence, opts);
  const w14 = mobileDepthCensusWave14(registry);
  const tierById = new Map(w25.sections.map((s) => [s.id, s.tier]));
  const tiers: DepthTier[] = ['STRUCTURE_ONLY', 'RECORDED_SHELL', 'MEASURED_LIVE'];
  const tierByTarget = Object.fromEntries(tiers.map((t) => [
    t, { tab: 0, stack: 0, total: 0 },
  ])) as MobileDepthW29['tierByTarget'];
  const tierByHonesty = Object.fromEntries(tiers.map((t) => [
    t, { GAP_PRESENT_NOT_LIVE: 0, UNPROVEN_NOT_LIVE: 0, CLAIM_STATE_DRIFT: 0 },
  ])) as MobileDepthW29['tierByHonesty'];
  const honesty: Record<HonestyClass, number> = {
    GAP_PRESENT_NOT_LIVE: 0, UNPROVEN_NOT_LIVE: 0, CLAIM_STATE_DRIFT: 0,
  };
  for (const s of registry) {
    const tier = tierById.get(s.id) ?? 'STRUCTURE_ONLY';
    const row = tierByTarget[tier];
    if (s.target.kind === 'tab') row.tab += 1; else row.stack += 1;
    row.total += 1;
    const h = honestyOf(s.state);
    tierByHonesty[tier][h] += 1;
    honesty[h] += 1;
  }
  const defects: string[] = [...w25.defects];
  if (honesty.GAP_PRESENT_NOT_LIVE !== w14.gapSections)
    defects.push('W29_GAP_TOTAL_DISAGREES_WAVE14');
  if (honesty.UNPROVEN_NOT_LIVE !== w14.unprovenSections)
    defects.push('W29_UNPROVEN_TOTAL_DISAGREES_WAVE14');
  if (honesty.CLAIM_STATE_DRIFT !== w14.claimStateSections)
    defects.push('W29_CLAIM_TOTAL_DISAGREES_WAVE14');
  if (honesty.CLAIM_STATE_DRIFT > 0)
    defects.push(`CLAIM_STATE_DRIFT — ${honesty.CLAIM_STATE_DRIFT} section(s) carry a claim shell state without measured evidence`);
  for (const t of tiers) {
    if (tierByTarget[t].total !== w25.tiers[t])
      defects.push(`W29_TIER_TOTAL_DISAGREES_WAVE25:${t}`);
    const honestyRow = Object.values(tierByHonesty[t])
      .reduce((n, x) => n + x, 0);
    if (honestyRow !== tierByTarget[t].total)
      defects.push(`W29_TIER_PARTITIONS_DISAGREE:${t}`);
  }
  const total = tiers.reduce((n, t) => n + tierByTarget[t].total, 0);
  if (total !== registry.length) defects.push('W29_PARTITION_NOT_TOTAL');
  return {
    sectionsTotal: registry.length,
    parity: w25.parity,
    parityMaintained: w25.parityMaintained,
    tierByTarget,
    tierByHonesty,
    honesty,
    measuredLive: w25.tiers.MEASURED_LIVE,
    deviceProof: 'UNMEASURED',
    execution: MOBILE_DEPTH_W29_EXECUTION,
    canExecute: MOBILE_DEPTH_W29_CAN_EXECUTE,
    defects,
    label: `MOBILE DEPTH W29 parity ${w25.parityMaintained ? '25/25 maintained' : 'DRIFTED — see defects'}; `
      + `gap-present-not-live ${honesty.GAP_PRESENT_NOT_LIVE} / unproven-not-live ${honesty.UNPROVEN_NOT_LIVE} / `
      + `claim-drift ${honesty.CLAIM_STATE_DRIFT}; MEASURED_LIVE ${w25.tiers.MEASURED_LIVE} `
      + '(measured evidence only); device proof UNMEASURED; execution DISABLED',
  };
}

/** Self-check on the real registry; empty means honest. */
export function mobileDepthWave29Violations(): string[] {
  const c = mobileDepthWave29();
  const bad: string[] = [...c.defects];
  if (c.sectionsTotal !== 25) bad.push(`total:${c.sectionsTotal}!=25`);
  if (!c.parityMaintained) bad.push('parity-not-maintained');
  if (c.measuredLive !== 0) bad.push('measured-live-without-evidence');
  if (c.honesty.CLAIM_STATE_DRIFT !== 0) bad.push('claim-state-present');
  if (c.deviceProof !== 'UNMEASURED') bad.push('device-proof-claimed');
  if (c.execution !== 'DISABLED' || c.canExecute !== false)
    bad.push('execution-surface');
  return bad;
}
