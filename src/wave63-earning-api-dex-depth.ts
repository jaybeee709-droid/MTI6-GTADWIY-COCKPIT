/* Wave 63 (2026-12-16, base e95dee7): earning-next / API
 * tier / DEX depth.
 *
 * Earning next: Wave42 audit carried whole. At e95dee7 the
 * built set includes FaucetCrypto #16 + DutchyCorp #17, but
 * Gener8 — queue 5, assumed Wave42 #15 in parallel — has no
 * walkthrough in this base. That numbering gap is flagged,
 * never renumbered over: Gener8 stays the next-prep
 * candidate (preparation order only, profitability UNKNOWN,
 * no earnings figure, owner joins alone outside MTI6, live
 * seam NOT_CONNECTED). Taxonomy: non-crypto money =
 * Earnings; crypto earning rates NOT_CONNECTED, no APY.
 *
 * API Tier 25: candidates/seams NOT_CONNECTED catalog only,
 * outside the 84+7 panel; KEY STORED is not connected,
 * health UNMEASURED, docs UNVERIFIED, DeepSeek excluded.
 *
 * DEX depth-15: depth-14 packet + Wave42 depth-13 packet
 * carried whole and checked for flip/proof agreement —
 * depth-13 is present in this base, closing depth-14's
 * not-in-base re-check by carrying it, not by flipping.
 * Parked flips flagged only, flipsApplied 0, rulings owed
 * to Daniel. Observation only: execution DISABLED,
 * canExecute false, signing/broadcast DISABLED, no numeric
 * returns, no recommendation.
 * Pure: fetches nothing, connects nothing, spawns no worker. */
import {
  BUILT_WALKTHROUGH_SUBJECTS, earningNextAudit, tier24Verdict,
  dexIntelDepth13Packet, type EarningNextAudit,
  type DexDepth13Packet,
} from './wave42-earning-api-dex-depth';
import {
  TIER25_CANDIDATES,
} from '../packages/knowledge-data/src/api-tier25-candidates';
import {
  TIER25_COUNT_PREVIEW, TIER25_SEAMS, validateTier25Seams,
} from '../packages/knowledge-data/src/api-tier25-seam';
import {
  dexIntelDepth14Packet, dexIntelDepth14Violations,
  type DexIntelDepth14Input, type DexIntelDepth14Packet,
} from './dex-intel-depth14';

export const WAVE63_EXECUTION = 'DISABLED' as const;

export interface Wave63Earning {
  audit: EarningNextAudit;
  builtSubjects: number;
  /** Assumed #15 with no walkthrough in base e95dee7. */
  numberingGap: {
    subject: 'gener8'; assumedNumber: 15;
    state: 'ASSUMED_NOT_IN_BASE_E95DEE7';
    laterBuilt: string[];
  } | null;
  flags: string[];
  violations: string[];
}

export function wave63EarningNext(): Wave63Earning {
  const audit = earningNextAudit();
  const violations = [...audit.violations];
  const flags: string[] = [];
  const gener8Built = BUILT_WALKTHROUGH_SUBJECTS.includes('gener8');
  const laterBuilt = ['faucetcrypto', 'dutchycorp']
    .filter((id) => BUILT_WALKTHROUGH_SUBJECTS.includes(id));
  const numberingGap = !gener8Built && laterBuilt.length > 0 ? {
    subject: 'gener8' as const, assumedNumber: 15 as const,
    state: 'ASSUMED_NOT_IN_BASE_E95DEE7' as const, laterBuilt,
  } : null;
  if (numberingGap) {
    flags.push(
      'EARNING_NUMBERING_GAP — Gener8 assumed #15 not in base '
      + `e95dee7 while ${laterBuilt.join(', ')} built as #16/#17; `
      + 'flagged, never renumbered, Gener8 is next-prep only');
    if (audit.nextPrepCandidate?.id !== 'gener8')
      violations.push('gener8-not-next-prep-despite-gap');
  }
  if (audit.nextPrepCandidate
    && BUILT_WALKTHROUGH_SUBJECTS.includes(audit.nextPrepCandidate.id))
    violations.push('next-prep-already-built');
  return {
    audit, builtSubjects: BUILT_WALKTHROUGH_SUBJECTS.length,
    numberingGap, flags, violations,
  };
}

export interface Tier25Verdict {
  candidates: number;
  seams: number;
  allNotConnected: boolean;
  healthUnmeasured: boolean;
  docsUnverified: boolean;
  tier24Candidates: number;
  preview: typeof TIER25_COUNT_PREVIEW;
  violations: string[];
}

export function tier25Verdict(): Tier25Verdict {
  const violations = [...validateTier25Seams()];
  for (const c of TIER25_CANDIDATES) {
    if (c.status !== 'NOT_CONNECTED') violations.push(`${c.id}:status`);
    if (c.verificationState !== 'UNVERIFIED')
      violations.push(`${c.id}:docs-claim`);
    if (c.healthState !== 'UNMEASURED') violations.push(`${c.id}:health`);
    if (c.id.toLowerCase().includes('deepseek'))
      violations.push('deepseek-present');
  }
  const t24 = tier24Verdict();
  violations.push(...t24.violations.map((v) => `tier24:${v}`));
  return {
    candidates: TIER25_CANDIDATES.length,
    seams: TIER25_SEAMS.length,
    allNotConnected: TIER25_SEAMS.every((s) =>
      s.status === 'NOT_CONNECTED' && s.fetcher === null
      && s.panelLeg === null && s.keyStoredCountsAsConnected === false),
    healthUnmeasured: TIER25_SEAMS.every(
      (s) => s.healthState === 'UNMEASURED'),
    docsUnverified: TIER25_CANDIDATES.every(
      (c) => c.verificationState === 'UNVERIFIED'),
    tier24Candidates: t24.candidates,
    preview: TIER25_COUNT_PREVIEW,
    violations,
  };
}

export interface DexDepth15Packet {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  workers: 0;
  depth13State: 'PRESENT_IN_BASE_E95DEE7_CARRIED_WHOLE';
  depth14: DexIntelDepth14Packet;
  depth13: DexDepth13Packet;
  flipsAgree: boolean;
  parkedFlipsFlagged: { flipsApplied: 0; flagged: number; rulingOwed: string[] };
  canExecuteProofs: number;
  violations: string[];
  note: string;
}

export function dexIntelDepth15Packet(
  input: DexIntelDepth14Input = {},
): DexDepth15Packet {
  const depth14 = dexIntelDepth14Packet(input);
  const depth13 = dexIntelDepth13Packet(input);
  const violations: string[] = [
    ...dexIntelDepth14Violations(input).map((v) => `depth14:${v}`),
    ...depth13.violations.map((v) => `depth13:${v}`),
  ];
  const flipsAgree =
    depth14.parkedFlipsFlagged.flipsApplied === 0
    && depth13.parkedFlipsFlagged.flipsApplied === 0
    && depth14.parkedFlipsFlagged.flagged
      === depth13.parkedFlipsFlagged.flagged
    && depth13.depth11Depth12AgreeOnFlips;
  if (!flipsAgree) violations.push('depth13-depth14-flip-disagreement');
  if (!input.ladder && depth14.quoteEvidenceState !== 'NO_LADDER_SUPPLIED')
    violations.push('depth15-ladder-absent-mislabelled');
  if (!input.liquidityRisk
    && depth14.liquidityRiskState !== 'NO_INPUT_SUPPLIED')
    violations.push('depth15-liquidity-absent-mislabelled');
  if (depth14.quote14 && !depth14.quote14.partitionAgrees)
    violations.push('depth15-quote-partition');
  if (depth14.liquidity14 && !depth14.liquidity14.partitionExact)
    violations.push('depth15-liquidity-partition');
  for (const p of depth14.canExecuteProofs)
    if (p.canExecute !== false || p.execution !== 'DISABLED')
      violations.push(`depth15-proof:${p.surface}`);
  return {
    execution: 'DISABLED', canExecute: false, observationOnly: true,
    signing: 'DISABLED', broadcast: 'DISABLED', workers: 0,
    depth13State: 'PRESENT_IN_BASE_E95DEE7_CARRIED_WHOLE',
    depth14, depth13, flipsAgree,
    parkedFlipsFlagged: {
      flipsApplied: 0,
      flagged: depth14.parkedFlipsFlagged.flagged,
      rulingOwed: [...depth14.parkedFlipsFlagged.rulingOwed],
    },
    canExecuteProofs: depth14.canExecuteProofs.length,
    violations,
    note: 'Depth-15 evidence packet only: depth-14 and depth-13 packets carried whole and checked for flip agreement (DEX58 partition preserved inside them or drift flagged), parked seats flagged with rulings owed and zero flips applied, absent ladder/liquidity input stays NO_LADDER_SUPPLIED/NO_INPUT_SUPPLIED never zero. No execution, no numeric returns, no recommendation.',
  };
}

export function wave63Violations(
  input: DexIntelDepth14Input = {},
): string[] {
  return [
    ...wave63EarningNext().violations.map((v) => `earning:${v}`),
    ...tier25Verdict().violations.map((v) => `tier25:${v}`),
    ...dexIntelDepth15Packet(input).violations.map((v) => `dex15:${v}`),
  ];
}
