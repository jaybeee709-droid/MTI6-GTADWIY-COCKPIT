/**
 * Mobile depth Wave 25 (2026-12-16): per-section depth tiers
 * with a parity guard.
 *
 * Parity 25/25 (Wave 6, maintained through Wave 10's depth
 * census) is STRUCTURE. This module classifies each of the 25
 * sections into an honest depth tier derived from its shell
 * state, and guards the parity invariant itself:
 *  - Registry must hold exactly 25 sections with unique ids;
 *    anything else is a PARITY_DRIFT defect, named — a section
 *    added/removed silently must never ride the 25/25 claim.
 *  - Tiers: STRUCTURE_ONLY (NOT_CONNECTED/UNAVAILABLE/DISABLED
 *    shell), RECORDED_SHELL (UNVERIFIED/UNKNOWN shell reading
 *    recorded registries), MEASURED_LIVE (only with per-section
 *    measured evidence: source + measuredAtMs inside the
 *    freshness window). No section is MEASURED_LIVE by
 *    default, by shell state, or by stale evidence.
 *  - A LIVE/VERIFIED shell state appearing in the registry is
 *    itself a defect (SHELL_STATE_OVERCLAIM): shell states
 *    describe structure, live depth is evidence, not a label.
 *  - Device proof stays UNMEASURED/owner-gated (Galaxy A14 5G
 *    prep is Wave 13/25 galaxy lanes); nothing here claims
 *    install, restart persistence, or rendered 360px.
 *
 * Pure derivation: fetches nothing, connects nothing, writes
 * no store. Execution DISABLED, canExecute false, no provider
 * key on device.
 */
import { sections, type SectionDef } from './sections';

export const MOBILE_DEPTH_W25_EXECUTION = 'DISABLED' as const;
export const MOBILE_DEPTH_W25_CAN_EXECUTE = false as const;
export const EXPECTED_SECTIONS = 25;

export type DepthTier = 'STRUCTURE_ONLY' | 'RECORDED_SHELL' | 'MEASURED_LIVE';

export interface SectionDepthEvidence {
  sectionId: string;
  source?: string | null;
  measuredAtMs?: number | null;
}

export interface SectionDepth {
  id: string;
  shellState: string;
  tier: DepthTier;
  label: string;
}

export interface MobileDepthW25 {
  sectionsTotal: number;
  parity: string;
  parityMaintained: boolean;
  tiers: Record<DepthTier, number>;
  sections: SectionDepth[];
  deviceProof: 'UNMEASURED';
  execution: 'DISABLED';
  canExecute: false;
  defects: string[];
  label: string;
}

const STRUCTURE_STATES = new Set(['NOT_CONNECTED', 'UNAVAILABLE', 'DISABLED']);

export function mobileDepthWave25(
  registry: SectionDef[] = sections,
  evidence: SectionDepthEvidence[] = [],
  opts: { nowMs: number; freshnessWindowMs: number } = {
    nowMs: Date.now(), freshnessWindowMs: 7 * 24 * 60 * 60 * 1000,
  },
): MobileDepthW25 {
  const defects: string[] = [];
  const ids = registry.map((s) => s.id);
  if (registry.length !== EXPECTED_SECTIONS || new Set(ids).size !== ids.length) {
    defects.push(`PARITY_DRIFT — registry holds ${registry.length} sections (${new Set(ids).size} unique ids), parity claim is 25/25; fix the registry or the claim, never ride both`);
  }
  const evById = new Map(evidence.map((e) => [e.sectionId, e]));
  const classified: SectionDepth[] = registry.map((s) => {
    if (s.state === ('LIVE' as never) || s.state === ('VERIFIED' as never)) {
      defects.push(`SHELL_STATE_OVERCLAIM — ${s.id} shell state ${s.state}; live depth is measured evidence, not a shell label`);
    }
    const ev = evById.get(s.id);
    const measured = !!ev?.source && ev.measuredAtMs !== null && ev.measuredAtMs !== undefined
      && Number.isFinite(ev.measuredAtMs) && ev.measuredAtMs <= opts.nowMs
      && opts.nowMs - ev.measuredAtMs <= opts.freshnessWindowMs;
    if (ev && !measured) {
      defects.push(`STALE_OR_INVALID_DEPTH_EVIDENCE — ${s.id} evidence does not support MEASURED_LIVE; tier stays at shell honesty`);
    }
    const tier: DepthTier = measured
      ? 'MEASURED_LIVE'
      : STRUCTURE_STATES.has(s.state) ? 'STRUCTURE_ONLY' : 'RECORDED_SHELL';
    return {
      id: s.id, shellState: s.state, tier,
      label: `${s.id}: ${tier} (shell ${s.state})`
        + (tier === 'MEASURED_LIVE' ? ` measured via ${ev?.source}` : ' — structure/recorded only, not live'),
    };
  });
  const tiers: Record<DepthTier, number> = {
    STRUCTURE_ONLY: 0, RECORDED_SHELL: 0, MEASURED_LIVE: 0,
  };
  for (const c of classified) tiers[c.tier] += 1;
  const parityMaintained = registry.length === EXPECTED_SECTIONS
    && new Set(ids).size === EXPECTED_SECTIONS;
  return {
    sectionsTotal: registry.length,
    parity: `${Math.min(registry.length, EXPECTED_SECTIONS)}/${EXPECTED_SECTIONS}`,
    parityMaintained,
    tiers,
    sections: classified,
    deviceProof: 'UNMEASURED',
    execution: MOBILE_DEPTH_W25_EXECUTION,
    canExecute: MOBILE_DEPTH_W25_CAN_EXECUTE,
    defects,
    label: `MOBILE DEPTH W25 parity ${parityMaintained ? '25/25 maintained' : 'DRIFTED — see defects'}; `
      + `tiers STRUCTURE_ONLY ${tiers.STRUCTURE_ONLY} / RECORDED_SHELL ${tiers.RECORDED_SHELL} / `
      + `MEASURED_LIVE ${tiers.MEASURED_LIVE} (measured evidence only); device proof UNMEASURED; execution DISABLED`,
  };
}
