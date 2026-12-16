/* Knowledge gate hardening cross-check (Wave30, 2026-12-16).
 * Importer-classifier evasion spellings + F2 evidence agreement.
 * Deliberately does NOT import the gate-pass issuer: prod src importing
 * the receipt machinery is the bypass the Wave4 checker forbids;
 * the GatePass lifecycle probe lives in the test script.
 * F2-OPEN-1 and Manasseh/Dan are flags only — reported, never
 * ruled or closed here. Execution DISABLED; enforcement OFF. */
import {
  classifyKnowledgeImporter, f2Open1Evidence, normalizeImporterPath,
} from './knowledge-bypass-surface';

export interface ImporterEvasionProbe {
  spellings: number;
  remainderSpellingsClassified: number;
  workforceSpellingsRefused: number;
  gatedHomeSpellingsClassified: number;
  f2State: string;
  enforcement: 'OFF';
  gatedCensusQueryExists: false;
}

const REMAINDER_SPELLINGS = [
  'src/mission-executors.ts',
  './src/mission-executors.ts',
  'src//mission-executors.ts',
  'src/./mission-executors.ts',
  'src/workforce/../mission-executors.ts',
  'src\\mission-executors.ts',
  '/src/mission-executors.ts',
  'src%2fmission-executors.ts',
  ' src/mission-executors.ts ',
];
const WORKFORCE_SPELLINGS = [
  'src/workforce/new-bot.ts',
  'src/./workforce/new-bot.ts',
  'src/screens/../workforce/new-bot.ts',
  'src%2fworkforce%2fnew-bot.ts',
  'src\\worker-new.ts',
  './src/bot-new.ts',
];
const GATED_SPELLINGS = [
  'src/knowledge-layer.ts',
  '././src/knowledge-layer.ts',
  'src/worlds/../knowledge-layer.ts',
];

export function probeImporterEvasion(): ImporterEvasionProbe {
  const ev = f2Open1Evidence();
  return {
    spellings: REMAINDER_SPELLINGS.length + WORKFORCE_SPELLINGS.length + GATED_SPELLINGS.length,
    remainderSpellingsClassified: REMAINDER_SPELLINGS
      .filter((p) => classifyKnowledgeImporter(p) === 'workforce-remainder').length,
    workforceSpellingsRefused: WORKFORCE_SPELLINGS
      .filter((p) => classifyKnowledgeImporter(p) === 'unpinned-workforce').length,
    gatedHomeSpellingsClassified: GATED_SPELLINGS
      .filter((p) => classifyKnowledgeImporter(p) === 'gated-home').length,
    f2State: ev.state,
    enforcement: ev.enforcement,
    gatedCensusQueryExists: ev.gatedCensusQueryExists,
  };
}

export function knowledgeGateW30Violations(): string[] {
  const bad: string[] = [];
  const e = probeImporterEvasion();
  if (e.remainderSpellingsClassified !== REMAINDER_SPELLINGS.length)
    bad.push(`remainder-spellings:${e.remainderSpellingsClassified}/${REMAINDER_SPELLINGS.length}`);
  if (e.workforceSpellingsRefused !== WORKFORCE_SPELLINGS.length)
    bad.push(`workforce-spellings:${e.workforceSpellingsRefused}/${WORKFORCE_SPELLINGS.length}`);
  if (e.gatedHomeSpellingsClassified !== GATED_SPELLINGS.length)
    bad.push(`gated-spellings:${e.gatedHomeSpellingsClassified}/${GATED_SPELLINGS.length}`);
  if (e.f2State !== 'OPEN') bad.push('F2-OPEN-1-not-OPEN-flag');
  if (e.enforcement !== 'OFF') bad.push('enforcement-not-OFF');
  if (normalizeImporterPath('src/a/../../etc/passwd') !== 'etc/passwd')
    bad.push('normalize-dotdot-escape');
  return bad;
}
