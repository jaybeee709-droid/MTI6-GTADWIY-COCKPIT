/* DEX58 gated-seat flip intelligence (2026-12-19 lane).
 * Intel rule applied to the flip packet: five shown components
 * per gated/no-feed seat, NO single score, UNKNOWN never zero,
 * prepare-only (CAN_EXECUTE=false), bot assignment stays
 * PROPOSED_NOT_ASSIGNED until the owner rules. Pure derivation
 * from the seat shells — no fetch, key, signing, or order. */
import { DEX58_SEAT_SHELLS } from './dex58-seat-shells';

export interface Dex58FlipIntel {
  workspaceId: string;
  /** 1. Rendered-leg evidence strength (qualitative band). */
  evidence: string;
  /** 2. Coverage of the seat's subject — partial, gap named. */
  coverage: string;
  /** 3. Source risk: limits/provenance, UNKNOWN stays UNKNOWN. */
  sourceRisk: string;
  /** 4. Risk of misreading the seat if flipped as-is. */
  flipRisk: string;
  /** 5. Bot assignment — proposed only, never assigned here. */
  assignment: 'PROPOSED_NOT_ASSIGNED';
  execution: 'DISABLED';
  canExecute: false;
  /** Owner ruling still owed; rendered evidence is not the flip. */
  rulingOwed: true;
}

const INTEL: Record<string, Omit<Dex58FlipIntel, 'workspaceId' | 'assignment' | 'execution' | 'canExecute' | 'rulingOwed'>> = {
  'ai-compute': {
    evidence: 'RENDERED LEG — OpenRouter models list probed 200/CORS * 2026-12-15 and re-probed 2026-12-19 (479 models, 961,649 B)',
    coverage: 'PARTIAL — inference list pricing only; GPU lease price NOT observed (Akash/Vast CORS-absent)',
    sourceRisk: 'SINGLE SOURCE, FREE_WITH_LIMITS, exact limit UNKNOWN',
    flipRisk: 'HIGH MISLABEL RISK — flipped as-is, inference price could be read as compute-market coverage',
  },
  modular: {
    evidence: 'RENDERED LEG — Celenium Celestia DA head+blob probed 200/CORS * 2026-12-15 and re-probed 2026-12-19 (487 B / 4,192 B)',
    coverage: 'PARTIAL — DA layer only; sequencing/settlement NOT observed, indexer rows are not a DA proof',
    sourceRisk: 'SINGLE INDEXER, FREE_WITH_LIMITS, exact limit UNKNOWN; L2Beat API shut down 2026-12-15, never wired',
    flipRisk: 'MEDIUM MISLABEL RISK — DA-only figure could be read as whole modular-stack coverage',
  },
  'cex-intelligence': {
    evidence: 'RENDERED LEG — 5-venue public BTC tickers probed 200/CORS-clean 2026-12-15 and re-probed 2026-12-19 (45-366 B)',
    coverage: 'PARTIAL — observation tickers only; reserves/flows/market structure NOT observed',
    sourceRisk: 'FIVE VENUES, FREE_WITH_LIMITS, exact limits UNKNOWN; USDT pairs are not USD',
    flipRisk: 'HIGH MISLABEL RISK — tickers flipped as-is could be read as CEX intelligence',
  },
};

export function dex58FlipIntelFor(id: string): Dex58FlipIntel | null {
  const shell = DEX58_SEAT_SHELLS[id];
  const intel = INTEL[id];
  if (!shell || !intel) return null;
  return {
    workspaceId: id, ...intel,
    assignment: 'PROPOSED_NOT_ASSIGNED',
    execution: 'DISABLED', canExecute: false, rulingOwed: true,
  };
}

export function dex58FlipIntelViolations(): string[] {
  const bad: string[] = [];
  for (const id of Object.keys(DEX58_SEAT_SHELLS)) {
    const i = dex58FlipIntelFor(id);
    if (!i) { bad.push(`${id}:missing-intel`); continue; }
    if (!i.evidence.trim() || !i.coverage.trim() || !i.sourceRisk.trim() || !i.flipRisk.trim())
      bad.push(`${id}:incomplete-component`);
    if (i.assignment !== 'PROPOSED_NOT_ASSIGNED' || i.execution !== 'DISABLED' || i.canExecute !== false)
      bad.push(`${id}:prepare-only-drift`);
    const text = JSON.stringify(i);
    if (/guaranteed|win ?rate|confidence score|risk score|expected return|overall score/i.test(text))
      bad.push(`${id}:claim-text`);
    if (/"(score|rating)":\s*\d/.test(text)) bad.push(`${id}:numeric-score`);
  }
  for (const id of Object.keys(INTEL))
    if (!DEX58_SEAT_SHELLS[id]) bad.push(`${id}:orphan-intel`);
  return bad;
}
