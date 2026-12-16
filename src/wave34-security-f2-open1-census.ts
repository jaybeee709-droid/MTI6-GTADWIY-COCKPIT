/* Wave34 security census (2026-12-16, base 5373c23).
 * F2-OPEN-1 stays OPEN while the measured workforce-remainder
 * importer set is non-empty; this census names that remainder
 * by classification/symbol count and refuses to round shadow
 * observation up to enforcement. F2 enforcement OFF, F4 gate/
 * dual-write OFF (Wave24 posture), execution DISABLED.
 * Candidate importer paths are classified against the pin:
 * unpinned workforce-pattern paths are defects, never blessed.
 * Pure: no enforcement change, no fetch, no secret handling. */
import {
  KNOWLEDGE_DIRECT_IMPORTERS, classifyKnowledgeImporter,
  f2Open1Remainder, f2Open1State,
} from './knowledge-bypass-surface';
import {
  auditF2F4Posture, type F2F4Posture, type F2F4PostureInput,
} from './security-f2-f4-posture';

export interface Wave34SecurityCensus {
  f2Open1: 'OPEN' | 'OWNER_SURFACES_ONLY';
  remainder: { path: string; symbols: number; note: string }[];
  byClassification: Record<string, number>;
  directImportersTotal: number;
  candidateClassifications: { path: string; classification: string }[];
  posture: F2F4Posture;
  enforcement: 'OFF';
  shadowIsEnforcement: false;
  closingRequires: string;
  defects: string[];
  execution: 'DISABLED';
  label: string;
}

export function wave34SecurityCensus(input: {
  candidatePaths?: string[];
  posture?: F2F4PostureInput;
} = {}): Wave34SecurityCensus {
  const remainder = f2Open1Remainder();
  const byClassification: Record<string, number> = {};
  for (const i of KNOWLEDGE_DIRECT_IMPORTERS) {
    byClassification[i.classification] =
      (byClassification[i.classification] ?? 0) + 1;
  }
  const candidateClassifications = (input.candidatePaths ?? []).map(
    (path) => ({ path, classification: classifyKnowledgeImporter(path) }));
  const posture = auditF2F4Posture(input.posture ?? {});
  const defects: string[] = [...posture.defects];
  for (const c of candidateClassifications) {
    if (c.classification === 'unpinned-workforce') {
      defects.push(`UNPINNED_WORKFORCE_IMPORTER — ${c.path} reads knowledge `
        + 'source data outside the pin; F2-OPEN-1 remainder would grow, '
        + 'never silently blessed');
    } else if (c.classification === 'unpinned') {
      defects.push(`UNPINNED_IMPORTER — ${c.path} needs a ruling + pin `
        + 'before any classification claim');
    }
  }
  const f2Open1 = remainder.length > 0 ? 'OPEN' : f2Open1State();
  return {
    f2Open1,
    remainder: remainder.map((i) => ({
      path: i.path, symbols: i.symbols.length, note: i.note,
    })),
    byClassification,
    directImportersTotal: KNOWLEDGE_DIRECT_IMPORTERS.length,
    candidateClassifications,
    posture,
    enforcement: 'OFF',
    shadowIsEnforcement: false,
    closingRequires: 'Owner ruling per remainder importer (route via '
      + 'knowledgeReadSync or rule owner-surface), pin updated in the '
      + 'same commit; a census never closes F2-OPEN-1',
    defects,
    execution: 'DISABLED',
    label: `Security census: F2-OPEN-1 ${f2Open1} `
      + `(measured remainder ${remainder.length}: `
      + `${remainder.map((i) => i.path).join(', ') || 'none'}), `
      + `F2 SHADOW/OBSERVE enforcement OFF (WOULD_ALLOW/WOULD_DENY are `
      + `observations, not blocks), F3 ${posture.f3.chain}, `
      + `F4 gate OFF dual-write OFF, execution DISABLED, `
      + `${defects.length} defect(s)`,
  };
}

export function wave34SecurityCensusViolations(
  c: Wave34SecurityCensus,
): string[] {
  const bad: string[] = [];
  if (c.execution !== 'DISABLED' || c.enforcement !== 'OFF'
    || c.shadowIsEnforcement !== false) bad.push('security-surface');
  if (c.remainder.length > 0 && c.f2Open1 !== 'OPEN') {
    bad.push('f2-open1-rounded-closed');
  }
  const sum = Object.values(c.byClassification)
    .reduce((n, x) => n + x, 0);
  if (sum !== c.directImportersTotal) bad.push('classification-partition');
  if ((c.byClassification['workforce-remainder'] ?? 0)
    !== c.remainder.length) bad.push('remainder-count-drift');
  if (c.posture.execution !== 'DISABLED'
    || c.posture.f2.enforcement !== 'OFF'
    || c.posture.f4.gate !== false || c.posture.f4.dualWrite !== false) {
    bad.push('posture-drift');
  }
  return bad;
}
