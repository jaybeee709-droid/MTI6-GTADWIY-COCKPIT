/* Wave72 (2026-12-16, base 55a8f4f): API Tier 27
 * NOT_CONNECTED catalog verdict. Candidates/seams outside
 * the 84+7 panel; KEY STORED is not connected, health
 * UNMEASURED, docs UNVERIFIED, limits UNKNOWN, DeepSeek
 * excluded. No signup/key/account/probe. Execution
 * DISABLED, canExecute false. Pure: fetches nothing. */
import { TIER27_CANDIDATES } from '../packages/knowledge-data/src/api-tier27-candidates';
import {
  TIER27_COUNT_PREVIEW, TIER27_SEAMS, validateTier27Seams,
} from '../packages/knowledge-data/src/api-tier27-seam';

export const WAVE72_EXECUTION = 'DISABLED' as const;

export interface Tier27Verdict {
  execution: 'DISABLED';
  canExecute: false;
  candidates: number;
  seams: number;
  allNotConnected: boolean;
  healthUnmeasured: boolean;
  docsUnverified: boolean;
  preview: typeof TIER27_COUNT_PREVIEW;
  violations: string[];
  note: string;
}

export function tier27Verdict(): Tier27Verdict {
  const violations = [...validateTier27Seams()];
  for (const c of TIER27_CANDIDATES) {
    if (c.status !== 'NOT_CONNECTED') violations.push(`${c.id}:status`);
    if (c.verificationState !== 'UNVERIFIED') violations.push(`${c.id}:docs-claim`);
    if (c.healthState !== 'UNMEASURED') violations.push(`${c.id}:health`);
    if (!c.limitsNote.includes('UNKNOWN')) violations.push(`${c.id}:limits`);
    if (c.id.toLowerCase().includes('deepseek')) violations.push('deepseek-present');
  }
  return {
    execution: 'DISABLED', canExecute: false,
    candidates: TIER27_CANDIDATES.length,
    seams: TIER27_SEAMS.length,
    allNotConnected: TIER27_SEAMS.every((s) =>
      s.status === 'NOT_CONNECTED' && s.fetcher === null
      && s.panelLeg === null && s.keyStoredCountsAsConnected === false),
    healthUnmeasured: TIER27_SEAMS.every((s) => s.healthState === 'UNMEASURED'),
    docsUnverified: TIER27_CANDIDATES.every((c) => c.verificationState === 'UNVERIFIED'),
    preview: TIER27_COUNT_PREVIEW,
    violations,
    note: 'Tier 27 is a NOT_CONNECTED UNVERIFIED hunt catalog outside the 84+7 panel (KEY STORED != CONNECTED, health UNMEASURED, limits UNKNOWN, DeepSeek excluded). Wiring needs a future authorized wave: docs verify, keyless probe (429 hard stop), governed fetcher+parser, panel leg, derived counts in the same commit. Execution DISABLED.',
  };
}

export function wave72Violations(): string[] {
  return tier27Verdict().violations;
}
