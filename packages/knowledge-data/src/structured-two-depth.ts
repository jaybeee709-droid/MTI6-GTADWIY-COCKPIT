/* Structured-two depth (Overnight Lane 15, 2026-12-15) — flip
 * criteria dossiers for the 2 remaining structured DEX58 seats
 * (encyclopedia + globe; 53/58 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg stands).
 *
 * This module deepens HONESTY, not coverage: it derives, per
 * seat, exactly which recorded criteria are met, which are not,
 * and which wait on an owner ruling — from the bridge records
 * and recorded inputs only. It flips nothing: a seat goes live
 * only when every criterion is MET with recorded evidence AND
 * the owner rules the flip. No count changes here, no pins, no
 * promotion, UNKNOWN is never zero, no score anywhere.
 * Shared single home: web shim re-exports; mobile imports the
 * package contract directly (phone = tablet). */
import { STRUCTURED_BRIDGES, structuredBridgeReadiness } from './structured-bridges';
import { ENCYCLOPEDIA_COUNTS } from './encyclopedia-data';

export type FlipCriterionState = 'MET' | 'NOT_MET' | 'OWNER_RULING_OWED' | 'UNKNOWN';

export interface FlipCriterion {
  criterion: string;
  state: FlipCriterionState;
  /** Recorded evidence behind the state — never invented. */
  evidence: string;
  /** What would satisfy it. */
  satisfiedBy: string;
}

export interface StructuredSeatDossier {
  workspaceId: 'encyclopedia' | 'globe';
  /** Screen truth state today — dossier never flips it. */
  state: 'RECORDED_ONLY';
  criteria: FlipCriterion[];
  /** True only when every criterion is MET. False today. */
  flipEligible: boolean;
  countLine: string;
}

export interface StructuredTwoInputs {
  encyclopediaVerified?: number;
  verifiedLocations?: number;
}

const COUNT_LINE = 'DEX58 53/58 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg — count stands until flip criteria are met with recorded evidence and the owner rules the flip.';

function probedCandidates(id: string): number {
  return STRUCTURED_BRIDGES[id].candidates.filter((c) => c.probeRecord).length;
}

export function structuredSeatDossier(
  id: 'encyclopedia' | 'globe', inputs: StructuredTwoInputs = {},
): StructuredSeatDossier {
  const bridge = STRUCTURED_BRIDGES[id];
  const readiness = structuredBridgeReadiness(id, {
    encyclopediaEntries: ENCYCLOPEDIA_COUNTS.total,
    encyclopediaVerified: inputs.encyclopediaVerified,
    verifiedLocations: inputs.verifiedLocations,
  });
  const criteria: FlipCriterion[] = [
    {
      criterion: 'Recorded base exists on-device',
      state: 'MET',
      evidence: bridge.recordedBase,
      satisfiedBy: 'Already recorded; keep provenance current.',
    },
    {
      criterion: 'Candidate governed source registry-recorded and probed keyless',
      state: probedCandidates(id) > 0 ? 'MET' : 'NOT_MET',
      evidence: `${probedCandidates(id)} candidate(s) carry recorded probe evidence; bridge state ${bridge.bridgeState}. A probe is evidence about the source, never coverage of the screen.`,
      satisfiedBy: 'Registry record + keyless probe with limits recorded (UNKNOWN where unobserved).',
    },
    {
      criterion: 'Readiness band from recorded evidence',
      state: readiness ? 'MET' : 'UNKNOWN',
      evidence: readiness ? `Band ${readiness.band}; execution ${readiness.execution}.` : 'Readiness UNKNOWN — no recorded inputs.',
      satisfiedBy: 'Recorded local evidence injected by the caller.',
    },
  ];
  if (id === 'encyclopedia') {
    const verified = inputs.encyclopediaVerified;
    criteria.push(
      {
        criterion: 'Externally verified records exist (per record, identity-anchored)',
        state: verified === undefined ? 'UNKNOWN' : verified > 0 ? 'MET' : 'NOT_MET',
        evidence: verified === undefined
          ? `Verified count UNKNOWN (never assumed zero); ${ENCYCLOPEDIA_COUNTS.total} recorded entries stay UNVERIFIED imports.`
          : `${verified} externally verified of ${ENCYCLOPEDIA_COUNTS.total} recorded entries.`,
        satisfiedBy: 'Identity anchors matched one by one against recorded evidence; import status never promotes.',
      },
      {
        criterion: 'Owner promotion ruling per record class',
        state: 'OWNER_RULING_OWED',
        evidence: 'DefiLlama exact-match found 0 matches across 2,784 records (taxonomy protocol-neutral); 25/28 families category-mapped. Promotion package prepared; ruling not recorded.',
        satisfiedBy: 'Owner rules per record class which evidence promotes truthState.',
      },
    );
  } else {
    const locs = inputs.verifiedLocations;
    criteria.push(
      {
        criterion: 'Owner-verified crypto locations recorded',
        state: locs === undefined ? 'UNKNOWN' : locs > 0 ? 'MET' : 'NOT_MET',
        evidence: locs === undefined
          ? 'Verified locations NONE_RECORDED in the registry summary; community-mapped records (BTC Map/OSM) are sourced but owner-unverified.'
          : `${locs} owner-verified location(s) recorded.`,
        satisfiedBy: 'Per-record owner verification with place identity anchor, source, verifiedAt, coordinates provenance.',
      },
      {
        criterion: 'Owner verified-location threshold ruling (D6 sphere-only lift)',
        state: 'OWNER_RULING_OWED',
        evidence: 'D6 keeps crypto sphere-only; no threshold ruling recorded for when pins may light.',
        satisfiedBy: 'Owner rules the verified-record threshold and record classes allowed to render pins.',
      },
    );
  }
  criteria.push({
    criterion: 'Owner flip ruling for this seat',
    state: 'OWNER_RULING_OWED',
    evidence: 'No flip ruling recorded; seat stays RECORDED_ONLY structured.',
    satisfiedBy: 'Owner explicitly rules the seat live after criteria above are MET.',
  });
  return {
    workspaceId: id,
    state: 'RECORDED_ONLY',
    criteria,
    flipEligible: criteria.every((c) => c.state === 'MET'),
    countLine: COUNT_LINE,
  };
}

export function structuredTwoDossiers(inputs: StructuredTwoInputs = {}): StructuredSeatDossier[] {
  return [structuredSeatDossier('encyclopedia', inputs), structuredSeatDossier('globe', inputs)];
}

export function structuredTwoViolations(): string[] {
  const bad: string[] = [];
  for (const d of structuredTwoDossiers()) {
    if (d.state !== 'RECORDED_ONLY') bad.push(`${d.workspaceId}:state`);
    if (d.flipEligible) bad.push(`${d.workspaceId}:flip-eligible-without-ruling`);
    if (!d.criteria.some((c) => c.state === 'OWNER_RULING_OWED'))
      bad.push(`${d.workspaceId}:ruling-criterion-missing`);
    if (d.criteria.some((c) => !c.evidence.trim() || !c.satisfiedBy.trim()))
      bad.push(`${d.workspaceId}:criterion-incomplete`);
  }
  const text = JSON.stringify(structuredTwoDossiers());
  if (/guaranteed|win ?rate|confidence score|risk score|expected return|\bapy\b/i.test(text))
    bad.push('claim-text');
  if (!text.includes('53/58 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg')) bad.push('count-line');
  return bad;
}
